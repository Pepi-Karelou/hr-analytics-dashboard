# AGENTS.md

An HR analytics dashboard in Excel, built on made-up employee data. It is a learning and
portfolio project by Spyridoula (Pepi) Karelou.

## Goal

- A working Excel dashboard that shows common HR metrics clearly.
- The owner understands every feature well enough to explain it in an interview.

## Working together

- Claude builds the dashboard, **one feature at a time**.
- After each feature, stop and explain it: what it shows, why HR cares about it, how it works
  in Excel (formulas, pivot tables, charts) and how to check or change it.
- Wait for the owner to say they have understood before starting the next feature.
- Use plain language. The owner has completed a Coursera course on HR dashboards and analytics
  in Excel, and is a beginner with GitHub and Claude Code.
- If something is unclear, ask.
- Commit and push only when the owner asks.

## Decisions so far

- Tool: Microsoft Excel (installed on this computer). One `.xlsx` workbook.
- Data: made up for this project.
- Repository (public): https://github.com/Pepi-Karelou/hr-analytics-dashboard
- Organisation: the fictional Grey Eagle University, 180 staff at the end of 2025, in four
  academic and three professional departments.
- Data: made by `generate_data.py` (`uv run generate_data.py`), which writes
  `data/employees.csv` and creates `hr-dashboard.xlsx` only if it does not exist.
- Period: 3 full years, 2023–2025.
- First feature: headcount.
- Method: formulas and pivot tables, no Power Query.
- Leave data: `Employees` columns M to R hold, for each of 2023–2025, `Leave Allowed` and a
  text column `Taken / Sick` (owner's choice of layout). `data/employees.csv` keeps the
  separate numbers, including other leave. Rules are in `generate_data.py`.

## Still to decide (ask the owner)

- Which metrics follow headcount. Candidates from the course: attrition, attendance,
  compensation trends.

Decided on 7 December 2026: navy (`#1F3864`) and teal (`#17A398`), keeping the existing
positions with one shared style on `Dashboard`, `Attrition` and `Leave`. Applied to the
workbook.

## Rules for a public repository

- **No real data about any person or employer**, including past employers of the owner.
- No email address, phone number or other private details in files or commits.
- State clearly in the README that all data is fictional.
- Commits use the GitHub noreply address set in this repository's local git config.
- Describe only what has been built. No invented results or claims of work experience.

## Building and checking

- Prefer a workbook with live formulas and pivot tables over pasted values, so the owner can
  trace every number.
- If a script generates the data, keep it in the repository and use a fixed random seed.
  `uv` is available for running Python.
- After each feature, open the workbook in Excel, check for formula errors and confirm that the
  totals match the source data.
- Git is at `C:\Program Files\Git\cmd\git.exe` and GitHub CLI at
  `C:\Program Files\GitHub CLI\gh.exe`, in case they are not on `PATH`.

## Progress

- [ ] Agree the open decisions above
- [x] Generate the fictional data
- [ ] Build the dashboard features, one at a time
  - Headcount: built (`Dashboard` and `Pivot check` sheets), explained, and the owner has
    confirmed they understand it.
  - Attrition: built (`Attrition` sheet with its own year selector; total and voluntary rates;
    second pivot on `Pivot check`). Explained, and the owner has confirmed they understand it.
  - Leave and absence: built (`Leave` sheet; `Leave data` sheet feeds it; third pivot on
    `Pivot check`). Absence = sick + other leave, divided by days available (weekdays minus
    public holidays and allowance; assumptions in cells on `Leave`). `Leave data` leave numbers
    are pasted from the CSV, so editing `Employees` does not change them. Explained, and the
    owner has confirmed they understand it.
- [x] Write the README with a screenshot (screenshots in `images/`; retake them if the sheets
  change).

## Where to continue

Decided on 8 December 2026: also build a web version of the dashboard, online with a link.
Plain HTML, CSS and JavaScript, reading `data/employees.csv`; no libraries. One page per feature
(`index.html` with `headcount.js`, `attrition.html` with `attrition.js`, `leave.html` with
`leave.js`), sharing `common.js` and `style.css`. The owner wants explainers for every action and
function: on the page and as comments in the code. View locally with
`uv run python -m http.server 8000 --bind 127.0.0.1`.

The three web pages are built, match Excel for 2023–2025, and the owner has confirmed they
understand them. Online since 8 December 2026 at
https://pepi-karelou.github.io/hr-analytics-dashboard/ (GitHub Pages, from `main`, root folder),
so anything merged into `main` goes live. Pull requests #1 and #2 are merged.

Compensation: `Compensation` sheet (snapshot at 31/12/2025, fourth pivot on `Pivot check`) and
`compensation.html` with `compensation.js`. Merged (pull request #3); all four live pages
matched Excel on 8 December 2026.

Stopped on 8 December 2026. The owner wants to continue with the website next time: ask what
they want to change or add. Not yet checked: how the pages look on a phone. The latest notes in
this file are on the `compensation` branch, not yet in `main`. The owner uses Google Drive and
could not change the Excel user name, so keep checking workbook metadata before each commit.
This Excel has no `MINIFS`/`MAXIFS` or dynamic arrays: use array formulas.

Before each commit, check the workbook for private metadata: Excel adds the local folder path
(`absPath` in `xl/workbook.xml`) and the Windows user's name (`lastModifiedBy` in
`docProps/core.xml`, and `refreshedBy` in `xl/pivotCache/`). Remove the path and set the name to
"Pepi Karelou".
