// The compensation page (compensation.html). Shared code is in common.js.

const SNAPSHOT_YEAR = 2025;  // there is one salary per person, so only one date is shown
const PART_TIME_SHARE = 0.6; // 3 days out of 5, like the yellow cell in Excel
const LEVELS = ["Lecturer", "Senior Lecturer", "Associate Professor", "Professor",
  "Assistant", "Officer", "Manager", "Director"];
const GENDERS = ["Female", "Male", "Not stated"];

// Gives a person's full-time equivalent salary as a number.
function salaryOf(person) {
  return Number(person["Annual Salary (FTE)"]);
}

// Gives the middle value of a list: half are below it and half above.
// With an even number of values, it is halfway between the middle two.
// Excel equivalent: MEDIAN.
function median(numbers) {
  const sorted = [...numbers].sort((a, b) => a - b);
  const middle = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;
}

// Works out every pay figure for a group of current staff.
// Excel equivalent: one row of a table on the Compensation sheet.
function payFigures(group) {
  const salaries = group.map(salaryOf);
  const sum = numbers => numbers.reduce((total, number) => total + number, 0);
  return {
    staff: group.length,
    average: sum(salaries) / group.length,
    median: median(salaries),
    lowest: Math.min(...salaries),
    highest: Math.max(...salaries),
    // What is actually paid: part-time staff get a share of the full-time salary
    cost: sum(group.map(person => salaryOf(person) *
      (person["Working Pattern"] === "Part-time" ? PART_TIME_SHARE : 1))),
  };
}

// Shows a number as pounds with no pence, such as £47,268.
function money(number) {
  return "£" + number.toLocaleString("en-GB", { maximumFractionDigits: 0 });
}

// Puts the main figures in the order of the table columns.
function payCells(name, f) {
  return [name, f.staff, money(f.average), money(f.median), money(f.lowest), money(f.highest)];
}

// Draws one horizontal bar of average salary for each name.
// The highest average gets the longest bar.
function showSalaryChart(id, names, groups) {
  const largest = Math.max(...groups.map(f => f.average));
  document.getElementById(id).innerHTML = groups.map((f, i) =>
    `<div class="chart-row">
       <div>${names[i]}</div>
       <div class="rate-bar">
         <div class="bar" style="width: ${f.average / largest * 80}%"></div>
         <span>${money(f.average)}</span></div>
     </div>`).join("");
}

// Calculates and draws the whole page.
function showPay(employees) {
  const staff = staffAtYearEnd(employees, SNAPSHOT_YEAR);
  const university = payFigures(staff);

  // Gives the pay figures for each value in a column, such as each department
  const split = (column, values) =>
    values.map(value => payFigures(staff.filter(person => person[column] === value)));

  const departments = split("Department", DEPARTMENTS);
  const levels = split("Job Level", LEVELS);
  const genders = split("Gender", GENDERS);

  // (male - female) / male, using either the average or the median
  const [female, male] = genders;
  const gap = key => percent((male[key] - female[key]) / male[key]);

  setText("staff", university.staff);
  setText("average", money(university.average));
  setText("median", money(university.median));
  setText("cost", money(university.cost));
  setText("gap", gap("median"));

  document.getElementById("departments").innerHTML = departments.map((f, i) =>
    row([...payCells(DEPARTMENTS[i], f), money(f.cost)])).join("");
  document.getElementById("university").innerHTML =
    row([...payCells("Whole university", university), money(university.cost)]);
  const departmentStaff = departments.reduce((total, f) => total + f.staff, 0);
  setText("check", departmentStaff === university.staff
    ? "Check: department totals match"
    : "CHECK FAILED: totals differ");
  showSalaryChart("department-chart", DEPARTMENTS, departments);

  document.getElementById("levels").innerHTML =
    levels.map((f, i) => row(payCells(LEVELS[i], f))).join("");
  document.getElementById("levels-total").innerHTML =
    row(payCells("All levels", university));
  showSalaryChart("level-chart", LEVELS, levels);

  document.getElementById("genders").innerHTML = genders.map((f, i) =>
    row([GENDERS[i], f.staff, money(f.average), money(f.median)])).join("");
  document.getElementById("gender-total").innerHTML =
    row(["All staff", university.staff, money(university.average), money(university.median)]) +
    row(["Gender pay gap (men compared with women)", "", gap("average"), gap("median")]);
}

startPage(showPay); // no year selector, so there is nothing to redraw
