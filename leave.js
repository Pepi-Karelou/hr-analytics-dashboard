// The leave and absence page (leave.html). Shared code is in common.js.

// Days per year, the same as the assumptions cells on the Excel Leave sheet.
// To try a different assumption, change a number, save and refresh the browser.
const ASSUMPTIONS = {
  "Full-time": { weekdays: 260, publicHolidays: 8, allowance: 25 },
  "Part-time": { weekdays: 156, publicHolidays: 5, allowance: 15 },
};

// Days a person could have worked in a full year.
function daysInFullYear(pattern) {
  const a = ASSUMPTIONS[pattern];
  return a.weekdays - a.publicHolidays - a.allowance;
}

// Counts the months of a year in which the person was employed on the 15th.
// Excel equivalent: the "Months Employed" column on the Leave data sheet.
function monthsEmployed(person, year) {
  const hired = toDate(person["Hire Date"]);
  const left = toDate(person["Leaving Date"]);
  let months = 0;
  for (let month = 0; month < 12; month++) {
    const middle = new Date(year, month, 15);
    if (hired <= middle && (left === null || left >= middle)) months++;
  }
  return months;
}

// Works out every leave figure for a group of employees in one year.
// Excel equivalent: one row of the department table, columns C to K.
function leaveFigures(group, year) {
  // The data file leaves the leave columns empty for years a person was not employed
  const people = group.filter(person => person[`Leave Entitlement ${year}`] !== "");

  // Adds up one number per person, like SUMIFS in Excel
  const sum = value => people.reduce((total, person) => total + value(person), 0);

  // Someone employed for half the year has half the days available
  const available = sum(person =>
    daysInFullYear(person["Working Pattern"]) * monthsEmployed(person, year) / 12);
  const sick = sum(person => Number(person[`Sick Days ${year}`]));
  const other = sum(person => Number(person[`Other Leave ${year}`]));
  const allowed = sum(person => Number(person[`Leave Entitlement ${year}`]));
  const taken = sum(person => Number(person[`Leave Taken ${year}`]));

  return {
    people: people.length,
    available,
    sick,
    other,
    allowed,
    absenceRate: available ? (sick + other) / available : 0,
    sicknessRate: available ? sick / available : 0,
    sickPerPerson: people.length ? sick / people.length : 0,
    holidayUsed: allowed ? taken / allowed : 0,
  };
}

// Shows a number with no decimals and a comma for thousands, such as 7,123.
function whole(number) {
  return number.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

// Puts the figures for one group in the order of the department table's columns.
function departmentRow(name, f) {
  return row([name, f.people, whole(f.available), f.sick, f.other, percent(f.absenceRate),
    percent(f.sicknessRate), f.sickPerPerson.toFixed(1), whole(f.allowed),
    percent(f.holidayUsed)]);
}

// Recalculates and redraws everything that depends on the selected year.
function showYear(employees, year) {
  const university = leaveFigures(employees, year);
  setText("absence-rate", percent(university.absenceRate));
  setText("sickness-rate", percent(university.sicknessRate));
  setText("sick-per-person", university.sickPerPerson.toFixed(1));
  setText("holiday-used", percent(university.holidayUsed));

  const departments = DEPARTMENTS.map(name =>
    leaveFigures(employees.filter(person => person["Department"] === name), year));

  document.getElementById("departments").innerHTML =
    departments.map((figures, i) => departmentRow(DEPARTMENTS[i], figures)).join("");
  document.getElementById("university").innerHTML =
    departmentRow("Whole university", university);

  // Do the departments add up to the university figures?
  const total = key => departments.reduce((sum, figures) => sum + figures[key], 0);
  const matches = ["people", "sick", "other"].every(key => total(key) === university[key]);
  setText("check", matches
    ? "Check: department totals match the leave data"
    : "CHECK FAILED: totals differ");

  showDepartmentChart(departments.map(f => [f.absenceRate, f.sicknessRate]));
}

// Fills the parts that do not change with the year: the trend and the assumptions.
function showAllYears(employees) {
  const years = YEARS.map(year => leaveFigures(employees, year));
  document.getElementById("trend-table").innerHTML = years.map((f, i) =>
    row([YEARS[i], percent(f.absenceRate), percent(f.sicknessRate),
      f.sickPerPerson.toFixed(1), percent(f.holidayUsed)])).join("");
  showYearChart(years.map(f => [f.absenceRate, f.sicknessRate]));

  const full = ASSUMPTIONS["Full-time"];
  const part = ASSUMPTIONS["Part-time"];
  document.getElementById("assumptions").innerHTML =
    row(["Weekdays worked", full.weekdays, part.weekdays]) +
    row(["Public holidays", full.publicHolidays, part.publicHolidays]) +
    row(["Holiday allowance", full.allowance, part.allowance]);
  document.getElementById("days-available").innerHTML =
    row(["Days available to work", daysInFullYear("Full-time"), daysInFullYear("Part-time")]);
}

startPage(showAllYears, showYear);
