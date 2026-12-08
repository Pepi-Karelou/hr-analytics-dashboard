// The headcount page (index.html). Shared code is in common.js.

const TREND_YEARS = [2022, 2023, 2024, 2025]; // years shown in the trend chart

// Each pair is [column name in the data file, value to count]
const MIX = [
  ["Staff Type", "Academic"], ["Staff Type", "Professional"],
  ["Contract Type", "Permanent"], ["Contract Type", "Fixed-term"],
  ["Working Pattern", "Full-time"], ["Working Pattern", "Part-time"],
];

// Puts a + in front of increases, as the Excel sheet does.
function withSign(number, text) {
  return number > 0 ? "+" + text : text;
}

// Builds one table row: name, count, share of the total and a bar.
// "largest" is the count that gets a full-width bar.
function tableRow(name, count, total, largest) {
  const share = (count / total * 100).toFixed(1) + "%";
  const width = count / largest * 100;
  return `<tr><td>${name}</td><td>${count}</td><td>${share}</td>
    <td class="bar-column"><div class="bar" style="width: ${width}%"></div></td></tr>`;
}

// Recalculates and redraws everything that depends on the selected year.
function showYear(employees, year) {
  const staff = staffAtYearEnd(employees, year);
  const total = staff.length;
  const lastYearTotal = staffAtYearEnd(employees, year - 1).length;
  const change = total - lastYearTotal;
  const percentChange = (change / lastYearTotal * 100).toFixed(1) + "%";

  setText("as-at", `as at 31/12/${year}`);
  setText("total", total);
  setText("change", withSign(change, String(change)));
  setText("percent-change", withSign(change, percentChange));
  setText("joined", peopleWithDateInYear(employees, "Hire Date", year).length);
  setText("left", peopleWithDateInYear(employees, "Leaving Date", year).length);

  // Count each department, then draw a row for each one
  const counts = DEPARTMENTS.map(
    name => staff.filter(person => person["Department"] === name).length);
  const largest = Math.max(...counts);
  const departmentSum = counts.reduce((sum, count) => sum + count, 0);
  document.getElementById("departments").innerHTML =
    DEPARTMENTS.map((name, i) => tableRow(name, counts[i], total, largest)).join("");
  setText("check", departmentSum === total
    ? "Check: department total matches total staff"
    : "CHECK FAILED: totals differ");

  document.getElementById("mix").innerHTML = MIX.map(([column, value]) => {
    const count = staff.filter(person => person[column] === value).length;
    return tableRow(value, count, total, total);
  }).join("");
}

// Draws the column chart. The tallest year fills the chart and the others are in proportion.
function showTrend(employees) {
  const totals = TREND_YEARS.map(year => staffAtYearEnd(employees, year).length);
  const largest = Math.max(...totals);
  document.getElementById("trend").innerHTML = TREND_YEARS.map((year, i) =>
    `<div class="trend-year">
       <div>${totals[i]}</div>
       <div class="trend-column" style="height: ${totals[i] / largest * 75}%"></div>
       <div>${year}</div>
     </div>`).join("");
}

startPage(showTrend, showYear);
