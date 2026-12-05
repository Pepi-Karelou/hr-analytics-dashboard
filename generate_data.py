# /// script
# requires-python = ">=3.11"
# dependencies = ["openpyxl"]
# ///
"""Make up the employee data for the fictional Grey Eagle University.

Run with:  uv run generate_data.py

Every value is invented. The fixed seed means each run gives the same data.
The script writes data/employees.csv. It creates the Excel workbook only if
there is none, so it never overwrites dashboard work.
"""

import csv
import random
from datetime import date, timedelta
from pathlib import Path

from openpyxl import Workbook
from openpyxl.styles import Alignment, Font
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.table import Table, TableStyleInfo

SEED = 2025
ROOT = Path(__file__).parent
CSV_PATH = ROOT / "data" / "employees.csv"
XLSX_PATH = ROOT / "hr-dashboard.xlsx"

# Staff employed on 31 December of 2022, 2023, 2024 and 2025
DEPARTMENTS = {
    "Business School": ("Academic", [31, 32, 34, 35]),
    "Science and Engineering": ("Academic", [36, 37, 39, 40]),
    "Arts and Humanities": ("Academic", [32, 31, 31, 30]),
    "Health and Social Sciences": ("Academic", [20, 22, 23, 25]),
    "Student Services": ("Professional", [17, 18, 19, 20]),
    "Library and IT": ("Professional", [15, 15, 14, 15]),
    "HR, Finance and Administration": ("Professional", [14, 14, 15, 15]),
}

# Job level: (share of staff, typical full-time salary in euros)
LEVELS = {
    "Academic": {
        "Lecturer": (45, 42000),
        "Senior Lecturer": (30, 53000),
        "Associate Professor": (15, 66000),
        "Professor": (10, 82000),
    },
    "Professional": {
        "Assistant": (35, 27000),
        "Officer": (40, 35000),
        "Manager": (20, 49000),
        "Director": (5, 72000),
    },
}

COLUMNS = [
    "Employee ID", "Department", "Staff Type", "Job Level", "Contract Type",
    "Working Pattern", "Gender", "Date of Birth", "Hire Date", "Leaving Date",
    "Leaving Reason", "Annual Salary (FTE)",
]

BASE_COLUMNS = list(COLUMNS)

# Leave columns, in days, for each year of the period
YEARS = (2023, 2024, 2025)
LEAVE_MEASURES = ("Leave Entitlement", "Leave Taken", "Sick Days", "Other Leave")
COLUMNS += [f"{measure} {year}" for year in YEARS for measure in LEAVE_MEASURES]

# Yearly holiday allowance (part-time assumes three days a week)
ALLOWANCE = {"Full-time": 25, "Part-time": 15}

rng = random.Random(SEED)


def random_date(start, end):
    return start + timedelta(days=rng.randint(0, (end - start).days))


def pick(weights):
    return rng.choices(list(weights), weights=list(weights.values()))[0]


def new_person(department, staff_type, hire_date):
    levels = LEVELS[staff_type]
    level = pick({name: share for name, (share, _) in levels.items()})
    youngest = {"Associate Professor": 33, "Professor": 40, "Director": 38,
                "Manager": 28, "Lecturer": 26, "Senior Lecturer": 30}.get(level, 22)
    age_at_hire = rng.randint(youngest, youngest + 20)
    fixed_term_share = 30 if level in ("Lecturer", "Assistant") else 10
    salary = levels[level][1] * rng.uniform(0.92, 1.10)
    return {
        "Department": department,
        "Staff Type": staff_type,
        "Job Level": level,
        "Contract Type": pick({"Fixed-term": fixed_term_share,
                               "Permanent": 100 - fixed_term_share}),
        "Working Pattern": pick({"Full-time": 80, "Part-time": 20}),
        "Gender": pick({"Female": 55, "Male": 43, "Not stated": 2}),
        "Date of Birth": hire_date - timedelta(days=int(age_at_hire * 365.25)
                                               + rng.randint(0, 364)),
        "Hire Date": hire_date,
        "Leaving Date": None,
        "Leaving Reason": None,
        "Annual Salary (FTE)": int(round(salary, -2)),
    }


def leaving_reason(person, leaving_date):
    age = (leaving_date - person["Date of Birth"]).days / 365.25
    if age >= 62:
        return "Retirement"
    if person["Contract Type"] == "Fixed-term":
        return pick({"End of contract": 60, "Resignation": 40})
    return pick({"Resignation": 82, "Redundancy": 10, "Dismissal": 8})


def leaving_weight(person, year):
    weight = 3.0 if person["Contract Type"] == "Fixed-term" else 1.0
    if year - person["Date of Birth"].year >= 62:
        weight *= 4
    return weight


def build_people():
    people = []
    for department, (staff_type, targets) in DEPARTMENTS.items():
        active = [
            new_person(department, staff_type,
                       random_date(date(2008, 1, 1), date(2022, 12, 15)))
            for _ in range(targets[0])
        ]
        people += active
        for year, target in zip((2023, 2024, 2025), targets[1:]):
            for _ in range(round(len(active) * rng.uniform(0.07, 0.14))):
                weights = [leaving_weight(p, year) for p in active]
                person = rng.choices(active, weights=weights)[0]
                person["Leaving Date"] = random_date(date(year, 1, 15),
                                                     date(year, 12, 30))
                person["Leaving Reason"] = leaving_reason(person,
                                                          person["Leaving Date"])
                active.remove(person)
            hires = [
                new_person(department, staff_type,
                           random_date(date(year, 1, 3), date(year, 12, 15)))
                for _ in range(target - len(active))
            ]
            people += hires
            active += hires

    people.sort(key=lambda p: p["Hire Date"])
    for number, person in enumerate(people, start=1):
        person["Employee ID"] = f"GEU{number:04d}"
    return people


def months_employed(person, year):
    """Count the months in which the person was employed on the 15th."""
    left = person["Leaving Date"]
    return sum(
        person["Hire Date"] <= date(year, month, 15)
        and (left is None or left >= date(year, month, 15))
        for month in range(1, 13)
    )


def add_leave(people):
    # A separate generator, so adding leave does not change the other data
    leave_rng = random.Random(SEED + 1)
    for person in people:
        for year in YEARS:
            months = months_employed(person, year)
            if months == 0:
                values = [None] * len(LEAVE_MEASURES)
            else:
                share = months / 12
                entitled = round(ALLOWANCE[person["Working Pattern"]] * share)
                taken = round(entitled * leave_rng.uniform(0.70, 1.00))
                sick = leave_rng.choices(
                    (0, 1, 2, 3, 4, 5, 7, 10, 15, 30),
                    weights=(25, 15, 18, 13, 9, 8, 5, 4, 2, 1))[0]
                other = leave_rng.choices(
                    (0, 1, 2, 3, 5), weights=(65, 15, 10, 6, 4))[0]
                values = [entitled, taken, round(sick * share),
                          round(other * share)]
            for measure, value in zip(LEAVE_MEASURES, values):
                person[f"{measure} {year}"] = value


def write_csv(people):
    CSV_PATH.parent.mkdir(exist_ok=True)
    with CSV_PATH.open("w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=COLUMNS)
        writer.writeheader()
        for person in people:
            # Dates are written as day/month/year
            writer.writerow({
                column: value.strftime("%d/%m/%Y") if isinstance(value, date)
                else value
                for column, value in person.items()
            })


LEAVE_NOTES = (
    "Leave Allowed: holiday days for the year (25 full-time, 15 part-time, pro-rata by months).",
    "Taken / Sick: annual leave days taken, then sick days. Blank means not employed that year.",
)


def sheet_row(person):
    """One Employees row, with leave shown as two columns for each year."""
    row = {column: person[column] for column in BASE_COLUMNS}
    for year in YEARS:
        taken = person[f"Leave Taken {year}"]
        row[f"Leave Allowed {year}"] = person[f"Leave Entitlement {year}"]
        row[f"Taken / Sick {year}"] = (
            None if taken is None else f"{taken} / {person[f'Sick Days {year}']}")
    return row


def write_workbook(people):
    book = Workbook()

    about = book.active
    about.title = "About"
    for line in (
        "Grey Eagle University: HR analytics dashboard",
        "All data in this workbook is fictional. It was made up for a learning project.",
        "Period covered: 1 January 2023 to 31 December 2025.",
        "Employees sheet: one row per person, including people who have left.",
        "A blank Leaving Date means the person was still employed on 31 December 2025.",
        "Annual Salary (FTE): full-time equivalent salary in euros.",
        *LEAVE_NOTES,
    ):
        about.append([line])
    about["A1"].font = Font(bold=True, size=14)
    about.column_dimensions["A"].width = 90

    sheet = book.create_sheet("Employees")
    rows = [sheet_row(person) for person in people]
    headings = list(rows[0])
    sheet.append(headings)
    for row in rows:
        sheet.append(list(row.values()))

    widths = [14, 32, 14, 21, 15, 18, 12, 15, 13, 15, 18, 21]
    widths += [21] * (len(headings) - len(widths))
    for index, width in enumerate(widths):
        letter = get_column_letter(index + 1)
        sheet.column_dimensions[letter].width = width
    for row in sheet.iter_rows(min_row=2):
        for cell in row[7:10]:
            cell.number_format = "dd/mm/yyyy"
            cell.alignment = Alignment(horizontal="right")
        row[11].number_format = "#,##0"
        for cell in row[12:]:
            cell.alignment = Alignment(horizontal="right")

    table = Table(displayName="Employees", ref=f"A1:{get_column_letter(len(headings))}{len(people) + 1}")
    table.tableStyleInfo = TableStyleInfo(name="TableStyleMedium2",
                                          showRowStripes=True)
    sheet.add_table(table)
    sheet.freeze_panes = "B2"
    book.save(XLSX_PATH)


def main():
    people = build_people()
    add_leave(people)
    write_csv(people)
    print(f"{len(people)} rows written to {CSV_PATH.name}")
    for year in (2022, 2023, 2024, 2025):
        end = date(year, 12, 31)
        count = sum(
            p["Hire Date"] <= end
            and (p["Leaving Date"] is None or p["Leaving Date"] > end)
            for p in people
        )
        print(f"Employed on 31/12/{year}: {count}")
    if XLSX_PATH.exists():
        print(f"{XLSX_PATH.name} already exists, so it was left unchanged")
    else:
        write_workbook(people)
        print(f"{XLSX_PATH.name} created")


if __name__ == "__main__":
    main()
