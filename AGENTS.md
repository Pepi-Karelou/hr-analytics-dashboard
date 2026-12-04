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
- Data: made up for this project. Not started yet; no existing files.
- Repository (public): https://github.com/Pepi-Karelou/hr-analytics-dashboard

## Still to decide (ask the owner)

- The fictional company: sector, size, departments, time period covered.
- Which metrics come first. Candidates from the course: headcount, attrition, attendance,
  compensation trends.
- Layout and colours of the dashboard.
- Whether to use only formulas and pivot tables, or also Power Query.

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
- [ ] Generate the fictional data
- [ ] Build the dashboard features, one at a time
- [ ] Write the README with a screenshot
