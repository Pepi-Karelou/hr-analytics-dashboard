// Code that every page uses. Keeping it in one place means a rule, such as who counts
// as "employed", is written once and cannot differ between pages.

const YEARS = [2023, 2024, 2025]; // years offered in the selector

const DEPARTMENTS = [
  "Business School", "Science and Engineering", "Arts and Humanities",
  "Health and Social Sciences", "Student Services", "Library and IT",
  "HR, Finance and Administration",
];

// Splits one line of the CSV file into its values.
// Commas separate values, except inside quotes ("HR, Finance and Administration").
// Excel equivalent: opening a CSV file, which splits it into columns.
function splitLine(line) {
  const values = [""];
  let insideQuotes = false;
  for (const character of line) {
    if (character === '"') insideQuotes = !insideQuotes;
    else if (character === "," && !insideQuotes) values.push("");
    else values[values.length - 1] += character;
  }
  return values;
}

// Turns the whole file into a list of employees, using the first line as column names.
// Excel equivalent: the Employees table.
function readCsv(text) {
  const [headings, ...rows] = text.trim().split(/\r?\n/).map(splitLine);
  return rows.map(row =>
    Object.fromEntries(headings.map((heading, i) => [heading, row[i]])));
}

// Turns text such as "31/12/2025" into a date the computer can compare.
// An empty value (no leaving date) becomes null, meaning "nothing".
function toDate(text) {
  if (!text) return null;
  const [day, month, year] = text.split("/").map(Number);
  return new Date(year, month - 1, day); // JavaScript counts months from 0
}

// Gives the list of people employed on 31 December of a year:
// hired on or before that day, and either still here or left after it.
// Excel equivalent: the two COUNTIFS added together.
function staffAtYearEnd(employees, year) {
  const yearEnd = new Date(year, 11, 31);
  return employees.filter(person => {
    const hired = toDate(person["Hire Date"]);
    const left = toDate(person["Leaving Date"]);
    return hired <= yearEnd && (left === null || left > yearEnd);
  });
}

// Gives the people whose date in the given column falls in the year.
// Used for joiners ("Hire Date") and leavers ("Leaving Date").
function peopleWithDateInYear(employees, column, year) {
  return employees.filter(person => {
    const date = toDate(person[column]);
    return date !== null && date.getFullYear() === year;
  });
}

// Writes some text into the part of the page that has this id.
function setText(id, text) {
  document.getElementById(id).textContent = text;
}

// Turns a fraction such as 0.0958 into the text "9.6%".
function percent(fraction) {
  return (fraction * 100).toFixed(1) + "%";
}

// Builds one table row from a list of values.
function row(values) {
  return "<tr>" + values.map(value => `<td>${value}</td>`).join("") + "</tr>";
}

// Builds a horizontal bar with its value written after it.
// "largest" is the value that gets the longest bar.
function rateBar(value, largest, colour) {
  const width = largest ? value / largest * 80 : 0; // 80% leaves room for the label
  return `<div class="rate-bar">
    <div class="bar ${colour}" style="width: ${width}%"></div><span>${percent(value)}</span></div>`;
}

// Draws a navy and a teal bar for each department.
// "pairs" holds [navy value, teal value] for each department, in DEPARTMENTS order.
function showDepartmentChart(pairs) {
  const largest = Math.max(...pairs.flat());
  document.getElementById("department-chart").innerHTML = pairs.map(([navy, teal], i) =>
    `<div class="chart-row">
       <div>${DEPARTMENTS[i]}</div>
       <div>${rateBar(navy, largest, "")}${rateBar(teal, largest, "teal")}</div>
     </div>`).join("");
}

// Draws a navy and a teal column for each year.
// "pairs" holds [navy value, teal value] for each year, in YEARS order.
function showYearChart(pairs) {
  const largest = Math.max(...pairs.flat());
  const column = (value, colour) =>
    `<div class="pair-item"><div>${percent(value)}</div>
       <div class="trend-column ${colour}" style="height: ${value / largest * 160}px"></div></div>`;

  document.getElementById("trend").innerHTML = pairs.map(([navy, teal], i) =>
    `<div class="trend-year">
       <div class="pair">${column(navy, "")}${column(teal, "teal")}</div>
       <div>${YEARS[i]}</div>
     </div>`).join("");
}

// The starting point for a page: load the data, fill the year selector and draw.
// Each page passes in two of its own functions:
//   drawOnce  - for parts that show every year
//   drawYear  - for parts that change with the selected year (leave out if there are none)
// If something goes wrong, it says so on the page instead of showing blanks.
async function startPage(drawOnce, drawYear) {
  try {
    const response = await fetch("data/employees.csv");
    if (!response.ok) throw new Error("data file not found");
    const employees = readCsv(await response.text());

    drawOnce(employees);
    if (!drawYear) return; // this page has no year selector

    const selector = document.getElementById("year");
    selector.innerHTML = YEARS.map(year => `<option>${year}</option>`).join("");
    selector.value = YEARS[YEARS.length - 1]; // begin with the latest year
    selector.addEventListener("change", () => drawYear(employees, Number(selector.value)));

    drawYear(employees, Number(selector.value));
  } catch (error) {
    const box = document.getElementById("error");
    box.hidden = false;
    box.textContent = "Could not load the data (" + error.message + "). " +
      "Open the page through the local server, not by double-clicking the file.";
  }
}
