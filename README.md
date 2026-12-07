# HR analytics dashboard

An HR dashboard in Excel for the fictional Grey Eagle University, covering headcount,
attrition, and leave and absence for 2023–2025. It is a learning and portfolio project.
Built with the help of Claude Code, as a way to learn how each part works.

**All data is fictional.** It was made up for this project and describes no real person or
organisation.

![Headcount sheet: total staff, staff by department, staff mix and year-end trend](images/headcount.png)

## What it shows

Each sheet has its own year selector.

- **Headcount:** totals for the selected year, by department and staff mix, with a year-end
  trend.
- **Attrition:** total and voluntary rates, by department, leavers by reason and a yearly trend.
- **Leave and absence:** absence and sickness absence rates, sick days per person and holiday
  used, by department and year.

## How the rates are calculated

| Measure | Calculation |
|---|---|
| Average headcount | (staff at start of year + staff at end of year) ÷ 2 |
| Attrition rate | leavers in the year ÷ average headcount |
| Voluntary rate | resignations in the year ÷ average headcount |
| Absence rate | (sick days + other leave) ÷ days available to work |
| Sickness absence rate | sick days ÷ days available to work |

Holiday is not counted as absence. The assumptions behind "days available to work" are in
cells on the `Leave` sheet.

## How it is built

- Excel formulas (such as `COUNTIFS`) on a table of employee records, and Excel charts.
- Pivot tables on the `Pivot check` sheet, to cross-check the formula results.
- No Power Query.

## More screenshots

### Attrition

![Attrition sheet: rates by department, leavers by reason and yearly trend](images/attrition.png)

### Leave and absence

![Leave and absence sheet: rates by department, yearly trend and assumptions](images/leave.png)

## Files

- `hr-dashboard.xlsx`: the workbook
- `data/employees.csv`: the made-up employee data
- `generate_data.py`: creates the data (`uv run generate_data.py`)
- `images/`: the screenshots above
