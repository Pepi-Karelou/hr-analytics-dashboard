// The attrition page (attrition.html). Shared code is in common.js.

const REASONS = ["Resignation", "End of contract", "Retirement", "Redundancy", "Dismissal"];

// Works out every attrition figure for a group of employees in one year.
// The group can be the whole university or one department.
// Excel equivalent: one row of the department table, columns C to I.
function attrition(group, year) {
  const atStart = staffAtYearEnd(group, year - 1).length; // 31 December the year before
  const atEnd = staffAtYearEnd(group, year).length;
  const average = (atStart + atEnd) / 2;
  const leavers = peopleWithDateInYear(group, "Leaving Date", year);
  const resignations = leavers.filter(person => person["Leaving Reason"] === "Resignation");
  return {
    atStart,
    atEnd,
    average,
    leavers: leavers.length,
    resignations: resignations.length,
    // "average ? ... : 0" avoids dividing by zero, like IFERROR in Excel
    rate: average ? leavers.length / average : 0,
    voluntaryRate: average ? resignations.length / average : 0,
  };
}

// Puts the figures for one group in the order of the department table's columns.
function departmentRow(name, f) {
  return row([name, f.atStart, f.atEnd, f.average.toFixed(1), f.leavers, f.resignations,
    percent(f.rate), percent(f.voluntaryRate)]);
}

// Recalculates and redraws everything that depends on the selected year.
function showYear(employees, year) {
  const whole = attrition(employees, year);
  setText("rate", percent(whole.rate));
  setText("voluntary-rate", percent(whole.voluntaryRate));
  setText("leavers", whole.leavers);
  setText("resignations", whole.resignations);
  setText("average", whole.average.toFixed(1));

  // Work out each department by giving attrition() only that department's people
  const departments = DEPARTMENTS.map(name =>
    attrition(employees.filter(person => person["Department"] === name), year));

  document.getElementById("departments").innerHTML =
    departments.map((figures, i) => departmentRow(DEPARTMENTS[i], figures)).join("");
  document.getElementById("university").innerHTML = departmentRow("Whole university", whole);

  const departmentLeavers = departments.reduce((sum, figures) => sum + figures.leavers, 0);
  setText("check", departmentLeavers === whole.leavers
    ? "Check: leaver totals match"
    : "CHECK FAILED: leaver totals differ");

  showDepartmentChart(departments.map(f => [f.rate, f.voluntaryRate]));
}

// Fills the "Leavers by reason" table: one column per year, then the 3-year total.
function showReasons(employees) {
  const leaversByYear = YEARS.map(year => peopleWithDateInYear(employees, "Leaving Date", year));

  // Adds up a list of numbers, like SUM in Excel
  const sum = numbers => numbers.reduce((total, number) => total + number, 0);

  const counts = REASONS.map(reason => leaversByYear.map(
    leavers => leavers.filter(person => person["Leaving Reason"] === reason).length));

  document.getElementById("reasons").innerHTML =
    counts.map((years, i) => row([REASONS[i], ...years, sum(years)])).join("");

  const yearTotals = leaversByYear.map(leavers => leavers.length);
  document.getElementById("reasons-total").innerHTML =
    row(["Total", ...yearTotals, sum(yearTotals)]);
}

// Fills the trend table and draws a pair of columns for each year.
function showTrend(employees) {
  const years = YEARS.map(year => attrition(employees, year));

  document.getElementById("trend-table").innerHTML = years.map((f, i) =>
    row([YEARS[i], f.average.toFixed(1), f.leavers, f.resignations,
      percent(f.rate), percent(f.voluntaryRate)])).join("");

  showYearChart(years.map(f => [f.rate, f.voluntaryRate]));
}

// The two parts that show every year are drawn once, when the page opens.
startPage(employees => {
  showReasons(employees);
  showTrend(employees);
}, showYear);
