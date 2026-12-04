"""Independently calculate Q1–Q10 directly from the original CSV and print JSON."""

import argparse
from collections import Counter
import csv
from datetime import date
from fractions import Fraction
import json
from pathlib import Path
from statistics import median


SOURCE = Path(__file__).resolve().parents[1] / "data" / "college_town_home_sales.csv"


def nullable(value, parse):
    return parse(value) if value.strip() else None


def load_rows():
    with SOURCE.open(encoding="utf-8", newline="") as source:
        sales = list(csv.DictReader(source))
    ids = [sale["listing_id"] for sale in sales]
    if not all(ids) or len(set(ids)) != len(ids):
        raise ValueError("Each sale must have a unique listing_id.")
    for sale in sales:
        for field in ("sale_price", "beds"):
            sale[field] = nullable(sale[field], int)
        for field in ("tax_annual_amount", "miles_to_campus"):
            sale[field] = nullable(sale[field], Fraction)
        for field in ("list_date", "contract_date", "sale_date"):
            sale[field] = nullable(sale[field], date.fromisoformat)
        sale["market_days"] = (
            (sale["contract_date"] - sale["list_date"]).days
            if sale["contract_date"] and sale["list_date"] else None
        )
    return sales


def city(sale):
    return f'{sale["city"]}, {sale["state"]}'


def valid(sale):
    price = sale["sale_price"]
    return price is not None and 10_000 <= price <= 5_000_000


def measure(rows, column):
    return [row[column] for row in rows if row[column] is not None]


def median_result(rows, column):
    values = measure(rows, column)
    return {"median": median(values) if values else None, "count": len(values)}


def prices(rows):
    values = measure(rows, "sale_price")
    if not values:
        return {"median": None, "mean": None, "gap": None, "count": 0}
    middle = Fraction(median(values))
    average = Fraction(sum(values), len(values))
    return {
        "median": middle,
        "mean": average,
        "gap": (average / middle - 1) * 100 if middle else None,
        "count": len(values),
    }


def rank(value, candidates):
    return None if value is None else 1 + sum(other > value for other in candidates if other is not None)


def calculate(sales, args):
    q1, q2, q3, q4, q5, q6, q7, q8 = ([] for _ in range(8))
    cities = {key: [sale for sale in sales if city(sale) == key]
              for key in sorted({city(sale) for sale in sales})}
    campuses = {key: [sale for sale in sales if sale["university"] == key and valid(sale)]
                for key in sorted({sale["university"] for sale in sales})}

    for name, city_sales in cities.items():
        valid_sales = [sale for sale in city_sales if valid(sale)]
        q1.append(dict(name=name, **median_result(valid_sales, "sale_price")))
        filtered = prices(valid_sales)
        q2.append(dict(name=name, **prices(city_sales), filteredMean=filtered["mean"], filteredGap=filtered["gap"]))
        q7.append(dict(name=name, **median_result(
            [sale for sale in valid_sales if sale["beds"] == args.bedrooms], "sale_price",
        )))
        q8.append(dict(name=name, **median_result(
            [sale for sale in valid_sales if args.minimum <= sale["sale_price"] <= args.maximum], "market_days",
        )))

    highest_gap = max((row["gap"] for row in q2 if row["gap"] is not None), default=None)
    extremes = {}
    for row in q2:
        name = row["name"]
        if row["gap"] is not None and row["gap"] == highest_gap:
            extremes[name] = sorted(
                ({"id": sale["listing_id"], "price": sale["sale_price"],
                  "saleDate": sale["sale_date"].isoformat() if sale["sale_date"] else None}
                 for sale in cities[name] if sale["sale_price"] is not None and not valid(sale)),
                key=lambda sale: (-sale["price"], sale["id"]),
            )
        raw_rank = rank(row["mean"], [item["mean"] for item in q2])
        valid_rank = rank(row["filteredMean"], [item["filteredMean"] for item in q2])
        q3.append(dict(
            name=name, mean=row["mean"], filteredMean=row["filteredMean"],
            rawRank=raw_rank, validRank=valid_rank,
            movement=raw_rank - valid_rank if raw_rank is not None and valid_rank is not None else None,
        ))

    for name, campus_sales in campuses.items():
        def year_median(year):
            return median_result(
                [sale for sale in campus_sales if sale["sale_date"] and sale["sale_date"].year == year],
                "sale_price",
            )["median"]

        prior, later = year_median(2024), year_median(2025)
        q4.append(dict(name=name, prior=prior, later=later,
                       change=Fraction(later - prior) / Fraction(prior) * 100
                       if prior is not None and later is not None else None))
        q5.append(dict(name=name, **median_result(campus_sales, "market_days")))
        taxable = [sale for sale in campus_sales if sale["tax_annual_amount"] is not None
                   and 0 < sale["tax_annual_amount"] < Fraction(sale["sale_price"], 10)]
        tax_total = sum(measure(taxable, "tax_annual_amount"))
        price_total = sum(measure(taxable, "sale_price"))
        q6.append(dict(name=name, totalTax=tax_total, totalPrice=price_total, count=len(taxable),
                       burden=Fraction(tax_total, price_total) * 100 if price_total else None))

    calendar = Counter(sale["sale_date"].month for sale in cities.get(args.city, [])
                       if sale["sale_date"] and sale["sale_date"].year == args.year)
    q9 = [calendar[month] for month in range(1, 13)]
    nearby = [sale for sale in campuses.get(args.campus, []) if sale["sale_price"] <= args.budget
              and sale["beds"] is not None and sale["beds"] >= args.minimum_bedrooms]
    distances = measure(nearby, "miles_to_campus")
    histogram = Counter(int(distance) for distance in distances)
    last_bin = int(max(measure(sales, "miles_to_campus"), default=-1))
    q10 = dict(median=median(distances) if distances else None, count=len(nearby), measured=len(distances),
               bins=[histogram[index] for index in range(last_bin + 1)])

    assert any(row["name"] == "Davis, CA" and row["median"] == 889_000
               and row["median"] == max(item["median"] for item in q1) for row in q1), "Q1 video check failed."
    assert any(row["name"] == "Athens, GA" and row["gap"] == highest_gap
               and round(float(row["gap"]), 1) == 32.8 for row in q2), "Q2 video check failed."
    return dict(q1=q1, q2=q2, extremes=extremes, q3=q3, q4=q4, q5=q5, q6=q6, q7=q7, q8=q8, q9=q9, q10=q10)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--bedrooms", type=int, default=3)
    parser.add_argument("--minimum", type=Fraction, default=250_000)
    parser.add_argument("--maximum", type=Fraction, default=500_000)
    parser.add_argument("--city", default="Athens, GA")
    parser.add_argument("--year", type=int, default=2025)
    parser.add_argument("--campus", default="University of Illinois Urbana-Champaign")
    parser.add_argument("--budget", type=Fraction, default=500_000)
    parser.add_argument("--minimum-bedrooms", type=int, default=3)
    result = calculate(load_rows(), parser.parse_args())
    print(json.dumps(result, indent=2, default=float, allow_nan=False))


if __name__ == "__main__":
    main()
