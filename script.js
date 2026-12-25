// =====================================
// DATA
// =====================================

const excluded = [
  "Akidah Akhlak",
  "Fikih",
  "SKI",
  "Bahasa Arab"
];

const initialE = [
  ["Al-Qur'an Hadis", [null, null]],
  ["Akidah Akhlak", [null, null]],
  ["Fikih", [null, null]],
  ["SKI", [null, null]],
  ["Bahasa Arab", [null, null]],
  ["PKN", [null, null]],
  ["Bahasa Indonesia", [null, null]],
  ["Matematika", [null, null]],
  ["IPA", [null, null]],
  ["IPS", [null, null]],
  ["Bahasa Inggris", [null, null]],
  ["PJOK", [null, null]],
  ["Informatika", [null, null]],
  ["Seni Budaya", [null, null]],
  ["Muatan Lokal", [null, null]]
];

const initialF = [
  ["Al-Qur'an Hadis", [null, null, null]],
  ["Akidah Akhlak", [null, null, null]],
  ["Fikih", [null, null, null]],
  ["SKI", [null, null, null]],
  ["Bahasa Arab", [null, null, null]],
  ["PKN", [null, null, null]],
  ["Bahasa Indonesia", [null, null, null]],
  ["Matematika", [null, null, null]],
  ["Bahasa Inggris", [null, null, null]],
  ["PJOK", [null, null, null]],
  ["Sejarah", [null, null, null]],
  ["Seni Budaya", [null, null, null]],
  ["Muatan Lokal", [null, null, null]],
  ["Biologi", [null, null, null]],
  ["Kimia", [null, null, null]],
  ["Fisika", [null, null, null]],
  ["Informatika", [null, null, null]],
  ["Matematika Tingkat Lanjut", [null, null, null]]
];

const initialTKA = [
  ["Bahasa Indonesia", null],
  ["Bahasa Inggris", null],
  ["Matematika", null],
  ["Mata Pelajaran Pilihan 1", null],
  ["Mata Pelajaran Pilihan 2", null]
];

let tkaBenchmarks = {
  "Bahasa Indonesia": { national: 500.29, province: 465.52, city: 517.53 },
  "Bahasa Inggris": { national: 547.96, province: 528.11, city: 576.29 },
  "Matematika": { national: 492.21, province: 477.21, city: 494.68 },
  "Matematika Tingkat Lanjut": { national: 523.03, province: 509.81, city: 534.85 },
  "Fisika": { national: 503.33, province: 492.86, city: 522.09 }
};

// Isi standar deviasi setelah datanya tersedia agar Z-score dapat dihitung.
let tkaStandardDeviations = {
  national: {
    "Bahasa Indonesia": 91.95,
    "Bahasa Inggris": 88.10,
    "Matematika": 71.62,
    "Matematika Tingkat Lanjut": 78.55,
    "Fisika": 82.19
  },
  province: {
    "Bahasa Indonesia": 87.12,
    "Bahasa Inggris": 81.22,
    "Matematika": 69.24,
    "Matematika Tingkat Lanjut": 79.51,
    "Fisika": 84.76
  },
  city: {
    "Bahasa Indonesia": 98.62,
    "Bahasa Inggris": 98.90,
    "Matematika": 70.24,
    "Matematika Tingkat Lanjut": 72.43,
    "Fisika": 75.07
  }
};

const comparisonVisibility = {
  mine: true,
  national: true,
  province: true,
  city: true
};

let phaseE = cloneData(initialE);
let phaseF = cloneData(initialF);
let tka = cloneTKA(initialTKA);
let tkaOptions = [
  "Fisika",
  "Kimia",
  "Biologi",
  "Matematika Tingkat Lanjut",
  "Informatika"
];

function cloneData(data) {
  return data.map(subject => [
    subject[0],
    [...subject[1]]
  ]);
}

function cloneTKA(data) {
  return data.map(subject => [subject[0], subject[1]]);
}

function isTKAPlaceholder(subjectName) {
  return subjectName === "Mata Pelajaran Pilihan 1" ||
    subjectName === "Mata Pelajaran Pilihan 2";
}


// =====================================
// ELEMEN HTML
// =====================================

const csvFile = document.getElementById("csvFile");
const importBtn = document.getElementById("importBtn");
const exportBtn = document.getElementById("exportBtn");
const reportBtn = document.getElementById("reportBtn");
const tkaBtn = document.getElementById("tkaBtn");
const reportModal = document.getElementById("reportModal");
const tkaModal = document.getElementById("tkaModal");
const comparisonChart = document.getElementById("comparisonChart");
const themeToggle = document.getElementById("themeToggle");
const themeToggleLabel = document.getElementById("themeToggleLabel");

function applyTheme(theme) {
  const isLight = theme === "light";
  document.body.dataset.theme = isLight ? "light" : "dark";
  themeToggle.setAttribute("aria-pressed", String(isLight));
  themeToggleLabel.textContent = isLight ? "Tema gelap" : "Tema terang";
  drawChart();
  drawComparisonChart();
}

const savedTheme = localStorage.getItem("rapor-theme") || "light";
applyTheme(savedTheme);

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.dataset.theme === "light" ? "dark" : "light";
  localStorage.setItem("rapor-theme", nextTheme);
  applyTheme(nextTheme);
});

importBtn.addEventListener("click", () => {
  csvFile.click();
});

exportBtn.addEventListener("click", exportCSV);
reportBtn.addEventListener("click", () => reportModal.showModal());
tkaBtn.addEventListener("click", () => tkaModal.showModal());

document.querySelectorAll("[data-close]").forEach(button => {
  button.addEventListener("click", () => {
    document.getElementById(button.dataset.close).close();
  });
});

document.querySelectorAll("[data-tab]").forEach(button => {
  button.addEventListener("click", () => {
    const target = button.dataset.tab;

    document.querySelectorAll("[data-tab]").forEach(tabButton => {
      tabButton.classList.toggle("active", tabButton === button);
    });

    document.querySelectorAll(".tab-panel").forEach(panel => {
      const isActive = panel.id === `${target}Tab`;
      panel.hidden = !isActive;
      panel.classList.toggle("active", isActive);
    });

    if (target === "rapor") {
      drawChart();
    } else {
      drawComparisonChart();
    }
  });
});

document.querySelectorAll("[data-series]").forEach(input => {
  input.closest(".comparison-toggle").classList.add("is-active");
  input.addEventListener("change", () => {
    comparisonVisibility[input.dataset.series] = input.checked;
    input.closest(".comparison-toggle").classList.toggle("is-active", input.checked);
    drawComparisonChart();
  });
});

window.addEventListener("resize", () => {
  drawChart();
  drawComparisonChart();
});

csvFile.addEventListener("change", importCSV);


// =====================================
// TABEL
// =====================================

function renderTables() {
  const eBody = document.getElementById("phaseE");
  const fBody = document.getElementById("phaseF");
  const tkaBody = document.getElementById("tkaSubjects");

  eBody.innerHTML = "";
  fBody.innerHTML = "";
  tkaBody.innerHTML = "";

  tka.forEach((subject, i) => {
    const tr = document.createElement("tr");
    const numberCell = document.createElement("td");
    numberCell.textContent = i + 1;
    tr.appendChild(numberCell);

    const nameCell = document.createElement("td");
    if (i >= 3) {
      nameCell.appendChild(createTKASelect(i));
    } else {
      const name = document.createElement("span");
      name.className = "subject-name";
      name.textContent = subject[0];
      nameCell.appendChild(name);
    }
    tr.appendChild(nameCell);

    const valueCell = document.createElement("td");
    valueCell.appendChild(createTKAInput(i, subject[1]));
    tr.appendChild(valueCell);

    const categoryCell = document.createElement("td");
    categoryCell.appendChild(createTKACategoryBadge(subject[1]));
    tr.appendChild(categoryCell);

    tkaBody.appendChild(tr);
  });

  phaseE.forEach((subject, i) => {
    const tr = document.createElement("tr");
    const numberCell = document.createElement("td");
    numberCell.textContent = i + 1;
    tr.appendChild(numberCell);

    const nameCell = document.createElement("td");

    const name = document.createElement("span");
    name.className = "subject-name";
    name.textContent = subject[0];

    nameCell.appendChild(name);

    if (excluded.includes(subject[0])) {
      const tag = document.createElement("span");
      tag.className = "excluded-tag";
      tag.textContent = "Non-eligible";
      nameCell.appendChild(tag);
    }

    tr.appendChild(nameCell);

    subject[1].forEach((value, j) => {
      const td = document.createElement("td");
      const input = createGradeInput("E", i, j, value);

      td.appendChild(input);
      tr.appendChild(td);
    });

    eBody.appendChild(tr);
  });

  phaseF.forEach((subject, i) => {
    const tr = document.createElement("tr");
    const numberCell = document.createElement("td");
    numberCell.textContent = i + 1;
    tr.appendChild(numberCell);

    const nameCell = document.createElement("td");

    const name = document.createElement("span");
    name.className = "subject-name";
    name.textContent = subject[0];

    nameCell.appendChild(name);

    if (excluded.includes(subject[0])) {
      const tag = document.createElement("span");
      tag.className = "excluded-tag";
      tag.textContent = "Non-eligible";
      nameCell.appendChild(tag);
    }

    tr.appendChild(nameCell);

    subject[1].forEach((value, j) => {
      const td = document.createElement("td");
      const input = createGradeInput("F", i, j, value);

      td.appendChild(input);
      tr.appendChild(td);
    });

    fBody.appendChild(tr);
  });

  renderReadOnlyTables();
}

function createTKASelect(row) {
  const select = document.createElement("select");
  select.className = "tka-subject-select";
  select.setAttribute("aria-label", `Mapel pilihan ${row - 2}`);

  const placeholder = tka[row][0];

  if (isTKAPlaceholder(placeholder)) {
    const placeholderOption = document.createElement("option");
    placeholderOption.value = placeholder;
    placeholderOption.textContent = placeholder;
    placeholderOption.selected = true;
    placeholderOption.disabled = true;
    select.appendChild(placeholderOption);
  }

  tkaOptions.forEach(optionName => {
    const option = document.createElement("option");
    option.value = optionName;
    option.textContent = optionName;
    option.selected = optionName === tka[row][0];
    select.appendChild(option);
  });

  select.addEventListener("change", () => {
    const nextSubject = select.value;
    const isDuplicate = !isTKAPlaceholder(nextSubject) && tka.some((subject, index) =>
      index !== row && subject[0] === nextSubject
    );

    if (isDuplicate) {
      showToast("Mata pelajaran TKA tidak boleh dipilih dua kali.", "warning");
      select.value = tka[row][0];
      return;
    }

    tka[row][0] = nextSubject;
    calculate();
  });

  return select;
}

function showToast(message, type = "info") {
  const container = document.getElementById("toastContainer");
  const toast = document.createElement("div");
  toast.className = `toast toast-${type}`;
  toast.textContent = message;
  container.appendChild(toast);

  requestAnimationFrame(() => toast.classList.add("is-visible"));

  setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => toast.remove(), 220);
  }, 2800);
}

function renderReadOnlyTables() {
  const eBody = document.getElementById("phaseEView");
  const fBody = document.getElementById("phaseFView");
  const tkaBody = document.getElementById("tkaSubjectsView");

  eBody.innerHTML = "";
  fBody.innerHTML = "";
  tkaBody.innerHTML = "";

  function appendReportRows(body, data) {
    data.forEach((subject, index) => {
      const tr = document.createElement("tr");
      const numberCell = document.createElement("td");
      numberCell.textContent = index + 1;
      tr.appendChild(numberCell);

      const nameCell = document.createElement("td");
      const name = document.createElement("span");
      name.className = "subject-name";
      name.textContent = subject[0];
      nameCell.appendChild(name);

      if (excluded.includes(subject[0])) {
        const tag = document.createElement("span");
        tag.className = "excluded-tag";
        tag.textContent = "Non-eligible";
        nameCell.appendChild(tag);
      }

      tr.appendChild(nameCell);
      subject[1].forEach(value => {
        const td = document.createElement("td");
        td.textContent = value ?? "-";
        tr.appendChild(td);
      });
      body.appendChild(tr);
    });
  }

  appendReportRows(eBody, phaseE);
  appendReportRows(fBody, phaseF);

  tka.forEach((subject, index) => {
    const tr = document.createElement("tr");
    const numberCell = document.createElement("td");
    numberCell.className = "tka-number-cell";
    numberCell.textContent = index + 1;
    tr.appendChild(numberCell);

    const nameCell = document.createElement("td");
    nameCell.textContent = subject[0];
    tr.appendChild(nameCell);

    const valueCell = document.createElement("td");
    valueCell.className = "tka-score-cell";
    valueCell.textContent = formatTKAValue(subject[1]);
    tr.appendChild(valueCell);

    const categoryCell = document.createElement("td");
    categoryCell.appendChild(createTKACategoryBadge(subject[1]));
    tr.appendChild(categoryCell);
    tkaBody.appendChild(tr);
  });
}

function formatDifference(value) {
  if (value === null || !Number.isFinite(Number(value))) return "-";
  const number = Number(value);
  const sign = number > 0 ? "+" : "";
  return sign + number.toFixed(2).replace(".", ",");
}

function getZScore(value, mean, standardDeviation) {
  if (
    value === null ||
    !Number.isFinite(Number(value)) ||
    !Number.isFinite(Number(standardDeviation)) ||
    Number(standardDeviation) <= 0
  ) {
    return null;
  }

  return (Number(value) - mean) / Number(standardDeviation);
}

function formatZScore(value, score) {
  if (score === null || score === "" || !Number.isFinite(Number(score))) {
    return "-";
  }

  return value === null ? "SD belum ada" : format(value);
}

function createComparisonCell(value, className = "") {
  const cell = document.createElement("td");
  cell.textContent = value;
  if (className) cell.className = className;
  return cell;
}

function renderComparisonTable() {
  const body = document.getElementById("comparisonRows");
  body.innerHTML = "";

  tka.forEach((subject, index) => {
    const name = subject[0];
    const score = subject[1];
    const benchmark = tkaBenchmarks[name];
    const tr = document.createElement("tr");

    tr.appendChild(createComparisonCell(index + 1));

    tr.appendChild(createComparisonCell(name));
    tr.appendChild(createComparisonCell(score ?? "-"));

    if (!benchmark) {
      const unavailableCell = createComparisonCell("Data acuan belum tersedia");
      unavailableCell.colSpan = 9;
      tr.appendChild(unavailableCell);
      body.appendChild(tr);
      return;
    }

    tr.appendChild(createComparisonCell(benchmark.national.toFixed(2).replace(".", ",")));
    tr.appendChild(createComparisonCell(formatDifference(score === null ? null : score - benchmark.national)));
    tr.appendChild(createComparisonCell(formatZScore(
      getZScore(score, benchmark.national, tkaStandardDeviations.national[name]),
      score
    )));
    tr.appendChild(createComparisonCell(benchmark.province.toFixed(2).replace(".", ",")));
    tr.appendChild(createComparisonCell(formatDifference(score === null ? null : score - benchmark.province)));
    tr.appendChild(createComparisonCell(formatZScore(
      getZScore(score, benchmark.province, tkaStandardDeviations.province[name]),
      score
    )));
    tr.appendChild(createComparisonCell(benchmark.city.toFixed(2).replace(".", ",")));
    tr.appendChild(createComparisonCell(formatDifference(score === null ? null : score - benchmark.city)));
    tr.appendChild(createComparisonCell(formatZScore(
      getZScore(score, benchmark.city, tkaStandardDeviations.city[name]),
      score
    )));

    body.appendChild(tr);
  });
}

function drawComparisonChart() {
  const canvas = comparisonChart;
  const ctx = canvas.getContext("2d");
  const darkMode = document.body.dataset.theme === "dark";
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (!width || !height) return;

  const ratio = window.devicePixelRatio || 1;
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const series = [
    { key: "mine", color: darkMode ? "#FBBF24" : "#F59E0B", textColor: "#1E293B" },
    { key: "national", color: darkMode ? "#6B8DD6" : "#1E3A8A", textColor: "#FFFFFF" },
    { key: "province", color: darkMode ? "#60A5FA" : "#2563EB", textColor: "#FFFFFF" },
    { key: "city", color: darkMode ? "#BFDBFE" : "#DBEAFE", textColor: "#1E293B" }
  ].filter(item => comparisonVisibility[item.key]);

  if (!series.length) return;

  const chartSubjects = tka.filter(subject => tkaBenchmarks[subject[0]]);
  const labels = chartSubjects.map(subject => subject[0]);
  const compactLabels = width < 760;
  const values = labels.flatMap(name => {
    const score = chartSubjects.find(subject => subject[0] === name)[1];
    const benchmark = tkaBenchmarks[name];
    return [
      comparisonVisibility.mine ? score : null,
      comparisonVisibility.national ? benchmark.national : null,
      comparisonVisibility.province ? benchmark.province : null,
      comparisonVisibility.city ? benchmark.city : null
    ].filter(value => value !== null);
  });

  if (!values.length) return;

  const left = 48;
  const right = 18;
  const top = 22;
  const bottom = 70;
  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;
  const max = Math.max(800, Math.ceil(Math.max(...values) / 50) * 50 + 50);
  const min = 0;
  const y = value => top + ((max - value) / (max - min)) * chartHeight;
  const groupWidth = chartWidth / labels.length;
  const barWidth = Math.min(24, (groupWidth * 0.78) / series.length);

  ctx.font = "11px Arial";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = darkMode ? "#AAB6C6" : "#718096";

  for (let i = 0; i <= 4; i++) {
    const value = max - (max * i / 4);
    const yy = y(value);
    ctx.beginPath();
    ctx.strokeStyle = darkMode ? "#3A4658" : "#e8edf5";
    ctx.moveTo(left, yy);
    ctx.lineTo(width - right, yy);
    ctx.stroke();
    ctx.fillStyle = darkMode ? "#AAB6C6" : "#718096";
    ctx.fillText(value.toFixed(0), left - 8, yy);
  }

  labels.forEach((label, index) => {
    const benchmark = tkaBenchmarks[label];
    const score = chartSubjects[index][1];
    const center = left + groupWidth * index + groupWidth / 2;
    const startX = center - (series.length * barWidth) / 2;

    series.forEach((item, seriesIndex) => {
      const value = item.key === "mine"
        ? score
        : benchmark[item.key];

      if (value === null) return;

      const barHeight = top + chartHeight - y(value);
      const x = startX + seriesIndex * barWidth;
      ctx.fillStyle = item.color;
      ctx.fillRect(x, y(value), Math.max(barWidth - 2, 1), barHeight);

      ctx.font = "10px Arial";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillStyle = item.textColor;
      if (barHeight > 24) {
        ctx.fillText(value.toFixed(0), x + (barWidth - 2) / 2, y(value) + 16);
      }
    });

    const displayLabel = compactLabels
      ? {
          "Bahasa Indonesia": "B. Indonesia",
          "Bahasa Inggris": "B. Inggris",
          "Matematika": "Matematika",
          "Matematika Tingkat Lanjut": "Mat. Lanjutan",
          "Fisika": "Fisika"
        }[label] || label
      : label.replace("Matematika Tingkat Lanjut", "Matematika Lanjutan");

    ctx.font = compactLabels ? "10px Arial" : "11px Arial";
    ctx.fillStyle = darkMode ? "#AAB6C6" : "#718096";
    ctx.textBaseline = "top";
    ctx.fillText(displayLabel, center, height - bottom + 10);
  });
}

function createTKAInput(row, value) {
  const input = document.createElement("input");

  input.type = "number";
  input.min = "200";
  input.max = "800";
  input.step = "any";
  input.value = value ?? "";
  input.setAttribute("aria-label", `Nilai TKA ${tka[row][0]}`);

  input.addEventListener("input", () => {
    const currentValue = input.value.trim();

    if (currentValue === "") {
      input.setCustomValidity("");
      tka[row][1] = null;
      const categoryBadge = input.closest("tr").querySelector(".tka-category-badge");
      categoryBadge.className = `tka-category-badge ${getTKACategoryClass(null)}`;
      categoryBadge.textContent = getTKACategory(null);
      calculate();
      return;
    }

    const number = Number(currentValue);

    if (!Number.isFinite(number) || number < 200 || number > 800) {
      input.setCustomValidity("Nilai TKA harus antara 200 dan 800.");
      input.reportValidity();
      return;
    }

    input.setCustomValidity("");
    tka[row][1] = number;
    const categoryBadge = input.closest("tr").querySelector(".tka-category-badge");
    categoryBadge.className = `tka-category-badge ${getTKACategoryClass(number)}`;
    categoryBadge.textContent = getTKACategory(number);
    calculate();
  });

  return input;
}


function createGradeInput(phase, row, col, value) {
  const input = document.createElement("input");

  input.type = "number";
  input.min = "0";
  input.max = "100";
  input.step = "any";
  input.value = value ?? "";

  input.dataset.phase = phase;
  input.dataset.row = row;
  input.dataset.col = col;

  const data = phase === "E" ? phaseE : phaseF;
  const semester = phase === "E" ? col + 1 : col + 3;

  input.setAttribute(
    "aria-label",
    `${data[row][0]} semester ${semester}`
  );

  input.addEventListener("input", () => {
    const currentValue = input.value.trim();
    const data = phase === "E" ? phaseE : phaseF;

    if (currentValue === "") {
      input.setCustomValidity("");
      data[row][1][col] = null;
      calculate();
      return;
    }

    const number = Number(currentValue);

    if (
      !Number.isFinite(number) ||
      number < 0 ||
      number > 100
    ) {
      input.setCustomValidity("Nilai harus antara 0 dan 100.");
      input.reportValidity();
      return;
    }

    input.setCustomValidity("");
    data[row][1][col] = number;

    calculate();
  });

  return input;
}


// =====================================
// PERHITUNGAN
// =====================================

function average(values) {
  const valid = values.filter(value =>
    value !== null &&
    value !== "" &&
    Number.isFinite(Number(value))
  ).map(Number);

  if (valid.length === 0) {
    return null;
  }

  return valid.reduce((a, b) => a + b, 0) / valid.length;
}


function getAverage(data, eligibleOnly = false) {
  const values = [];

  data.forEach(subject => {
    if (eligibleOnly && excluded.includes(subject[0])) {
      return;
    }

    subject[1].forEach(value => {
      if (
        value !== null &&
        value !== "" &&
        Number.isFinite(Number(value))
      ) {
        values.push(Number(value));
      }
    });
  });

  return average(values);
}


function getSemesterAverage(semester, eligibleOnly = false) {
  const data = semester <= 2 ? phaseE : phaseF;

  const column = semester <= 2
    ? semester - 1
    : semester - 3;

  const values = [];

  data.forEach(subject => {
    if (eligibleOnly && excluded.includes(subject[0])) {
      return;
    }

    const value = subject[1][column];

    if (
      value !== null &&
      value !== "" &&
      Number.isFinite(Number(value))
    ) {
      values.push(Number(value));
    }
  });

  return average(values);
}

function getTKAAverage() {
  return average(tka.map(subject => subject[1]));
}

function getTKACategory(value) {
  if (value === null || value === "" || !Number.isFinite(Number(value))) {
    return "-";
  }

  const score = Number(value);

  if (score >= 725) return "Istimewa";
  if (score >= 600) return "Baik";
  if (score >= 400) return "Memadai";
  return "Kurang";
}

function getTKACategoryClass(value) {
  const category = getTKACategory(value).toLowerCase();
  return category === "-" ? "home-badge-empty" : `home-badge-${category}`;
}

function createTKACategoryBadge(value) {
  const badge = document.createElement("span");
  badge.className = `tka-category-badge ${getTKACategoryClass(value)}`;
  badge.textContent = getTKACategory(value);
  return badge;
}

function formatTKAValue(value) {
  return value === null || value === "" || !Number.isFinite(Number(value))
    ? "-"
    : Number(value).toFixed(2);
}


function format(value) {
  return value === null
    ? "-"
    : value.toFixed(2).replace(".", ",");
}


function calculate() {
  document.getElementById("eAll").textContent =
    format(getAverage(phaseE));

  document.getElementById("eEligible").textContent =
    format(getAverage(phaseE, true));

  document.getElementById("fAll").textContent =
    format(getAverage(phaseF));

  document.getElementById("fEligible").textContent =
    format(getAverage(phaseF, true));

  const allData = [...phaseE, ...phaseF];

  document.getElementById("totalAll").textContent =
    format(getAverage(allData));

  document.getElementById("totalEligible").textContent =
    format(getAverage(allData, true));

  document.getElementById("tkaAverage").textContent =
    format(getTKAAverage());

  const tkaCategory = document.getElementById("tkaCategory");
  const tkaAverage = getTKAAverage();
  tkaCategory.className = `tka-category-badge tka-average-category ${getTKACategoryClass(tkaAverage)}`;
  tkaCategory.textContent = getTKACategory(tkaAverage);

  renderReadOnlyTables();
  renderComparisonTable();
  drawChart();
  drawComparisonChart();
}

async function loadTKAData() {
  try {
    const response = await fetch("db/tka-benchmark.json", { cache: "no-store" });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const database = await response.json();
    const subjects = database.subjects;

    if (!subjects || typeof subjects !== "object") {
      throw new Error("Format data TKA tidak valid.");
    }

    if (Array.isArray(database.optionalSubjects) && database.optionalSubjects.length) {
      tkaOptions = database.optionalSubjects.filter(subject =>
        typeof subject === "string" && subject.trim() !== ""
      );
    }

    const nextBenchmarks = {};
    const nextStandardDeviations = {
      national: {},
      province: {},
      city: {}
    };

    Object.entries(subjects).forEach(([name, data]) => {
      nextBenchmarks[name] = {
        national: Number(data.national),
        province: Number(data.province),
        city: Number(data.city)
      };

      nextStandardDeviations.national[name] = Number(data.standardDeviation.national);
      nextStandardDeviations.province[name] = Number(data.standardDeviation.province);
      nextStandardDeviations.city[name] = Number(data.standardDeviation.city);
    });

    tkaBenchmarks = nextBenchmarks;
    tkaStandardDeviations = nextStandardDeviations;
    renderTables();
    calculate();
    renderComparisonTable();
    drawComparisonChart();
  } catch (error) {
    console.warn("Data db TKA tidak dapat dimuat. Menggunakan data bawaan.", error.message);
  }
}


// =====================================
// GRAFIK
// =====================================

function drawChart() {
  const canvas = document.getElementById("chart");
  const ctx = canvas.getContext("2d");
  const darkMode = document.body.dataset.theme === "dark";

  const width = canvas.clientWidth;
  const height = canvas.clientHeight;

  if (!width || !height) return;

  const ratio = window.devicePixelRatio || 1;

  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);

  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);

  const all = [1, 2, 3, 4, 5].map(s =>
    getSemesterAverage(s, false)
  );

  const eligible = [1, 2, 3, 4, 5].map(s =>
    getSemesterAverage(s, true)
  );

  const valid = [...all, ...eligible].filter(v => v !== null);

  if (!valid.length) return;

  let min = Math.max(0, Math.floor(Math.min(...valid) - 3));
  let max = Math.min(100, Math.ceil(Math.max(...valid) + 3));

  if (max === min) {
    min = Math.max(0, min - 1);
    max = Math.min(100, max + 1);
  }

  const left = 43;
  const right = 15;
  const top = 25;
  const bottom = 40;

  const chartWidth = width - left - right;
  const chartHeight = height - top - bottom;

  const x = i => left + i * (chartWidth / 4);
  const y = value =>
    top + ((max - value) / (max - min)) * chartHeight;

  // Garis horizontal dan angka sumbu Y
  ctx.font = "11px Arial";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";
  ctx.fillStyle = darkMode ? "#AAB6C6" : "#718096";

  for (let i = 0; i <= 4; i++) {
    const value = min + ((max - min) * i / 4);
    const yy = y(value);

    ctx.beginPath();
    ctx.strokeStyle = darkMode ? "#3A4658" : "#e8edf5";
    ctx.moveTo(left, yy);
    ctx.lineTo(width - right, yy);
    ctx.stroke();

    ctx.fillStyle = darkMode ? "#AAB6C6" : "#718096";
    ctx.fillText(value.toFixed(0), left - 8, yy);
  }

  // Label semester
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = darkMode ? "#AAB6C6" : "#718096";
    ctx.fillText("S" + (i + 1), x(i), height - bottom + 12);
  }

  function drawLine(data, color, isEligible) {
    ctx.strokeStyle = color;
    ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    let started = false;

    ctx.beginPath();

    data.forEach((value, i) => {
      if (value === null) {
        started = false;
        return;
      }

      if (!started) {
        ctx.moveTo(x(i), y(value));
        started = true;
      } else {
        ctx.lineTo(x(i), y(value));
      }
    });

    ctx.stroke();

    data.forEach((value, i) => {
      if (value === null) return;

      ctx.beginPath();
      ctx.arc(x(i), y(value), 4, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.font = "11px Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = color;

      if (isEligible) {
        ctx.textBaseline = "top";
        ctx.fillText(
          value.toFixed(2),
          x(i),
          y(value) + 10
        );
      } else {
        ctx.textBaseline = "bottom";
        ctx.fillText(
          value.toFixed(2),
          x(i),
          y(value) - 10
        );
      }
    });
  }

  drawLine(all, darkMode ? "#82A9FF" : "#4969d8", false);
  drawLine(eligible, darkMode ? "#63D2A4" : "#16865b", true);
}


// =====================================
// MEMBACA CSV
// =====================================

function detectCSVDelimiter(text) {
  const firstLine = String(text)
    .replace(/^\uFEFF/, "")
    .split(/\r\n|\n|\r/)
    .find(line => line.trim() !== "") || "";

  let commaCount = 0;
  let semicolonCount = 0;
  let quoted = false;

  for (let i = 0; i < firstLine.length; i++) {
    const char = firstLine[i];
    const next = firstLine[i + 1];

    if (char === '"' && quoted && next === '"') {
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (!quoted && char === ",") {
      commaCount++;
    } else if (!quoted && char === ";") {
      semicolonCount++;
    }
  }

  return semicolonCount > commaCount ? ";" : ",";
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;
  const delimiter = detectCSVDelimiter(text);

  text = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      field += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === delimiter && !quoted) {
      row.push(field);
      field = "";
    } else if (
      (char === "\n" || char === "\r") &&
      !quoted
    ) {
      if (char === "\r" && next === "\n") {
        i++;
      }

      row.push(field);

      if (row.some(value => value.trim() !== "")) {
        rows.push(row);
      }

      row = [];
      field = "";
    } else {
      field += char;
    }
  }

  if (quoted) {
    throw new Error("Terdapat tanda kutip CSV yang tidak berpasangan.");
  }

  row.push(field);

  if (row.some(value => value.trim() !== "")) {
    rows.push(row);
  }

  return rows;
}


// =====================================
// IMPOR CSV
// =====================================

function importCSV(event) {
  const file = event.target.files[0];

  if (!file) return;

  const reader = new FileReader();

  reader.onload = function(e) {
    try {
      const rows = parseCSV(e.target.result);

      if (rows.length < 2) {
        throw new Error("File CSV kosong atau tidak memiliki data.");
      }

      const expected = [
        "mata pelajaran",
        "s1",
        "s2",
        "s3",
        "s4",
        "s5"
      ];

      const header = rows[0].map(value =>
        value.trim().toLowerCase()
      );

      const hasTKAColumn =
        (header.length === 7 || header.length === 9) &&
        header[6] === "nilai tka";

      const hasChoiceColumns =
        header.length === 9 &&
        header[7] === "mapel pilihan 1" &&
        header[8] === "mapel pilihan 2";

      if (
        (![6, 7, 9].includes(header.length)) ||
        (header.length === 7 && !hasTKAColumn) ||
        (header.length === 9 && (!hasTKAColumn || !hasChoiceColumns)) ||
        expected.some((value, i) => header[i] !== value)
      ) {
        throw new Error(
          "Format kolom tidak sesuai. Gunakan format rapor S1-S5, Nilai TKA, Mapel Pilihan 1, dan Mapel Pilihan 2."
        );
      }

      const newE = cloneData(initialE);
      const newF = cloneData(initialF);
      const newTKA = cloneTKA(tka);
      const normalizeCSVValue = value =>
        String(value ?? "").trim().toLowerCase();

      if (hasChoiceColumns) {
        const choiceRow = rows.find(row =>
          String(row[0] ?? "").trim().toLowerCase() === "pilihan tka"
        );

        if (!choiceRow) {
          throw new Error("Baris Pilihan TKA tidak ditemukan.");
        }

        const choiceNames = [
          String(choiceRow[7] ?? "").trim(),
          String(choiceRow[8] ?? "").trim()
        ];
        const mandatoryNames = new Set(newTKA.slice(0, 3).map(subject => subject[0]));
        const availableChoices = new Map(
          tkaOptions.map(subject => [normalizeCSVValue(subject), subject])
        );

        choiceNames.forEach((choiceName, choiceIndex) => {
          const normalizedChoiceName = normalizeCSVValue(choiceName);

          if (
            !choiceName ||
            choiceName === "-" ||
            normalizedChoiceName === "mata pelajaran pilihan 1" ||
            normalizedChoiceName === "mata pelajaran pilihan 2"
          ) {
            choiceNames[choiceIndex] = `Mata Pelajaran Pilihan ${choiceIndex + 1}`;
            return;
          }

          const canonicalChoiceName = availableChoices.get(normalizeCSVValue(choiceName));

          if (!canonicalChoiceName || mandatoryNames.has(canonicalChoiceName)) {
            throw new Error(`Mapel Pilihan ${choiceIndex + 1} tidak tersedia di database TKA.`);
          }

          choiceNames[choiceIndex] = canonicalChoiceName;
        });

        if (
          !isTKAPlaceholder(choiceNames[0]) &&
          !isTKAPlaceholder(choiceNames[1]) &&
          choiceNames[0] === choiceNames[1]
        ) {
          throw new Error("Mapel Pilihan 1 dan Mapel Pilihan 2 tidak boleh sama.");
        }

        newTKA[3][0] = choiceNames[0];
        newTKA[4][0] = choiceNames[1];
      }

      const seen = new Set();

      const normalize = value =>
        value.trim().toLowerCase();

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];

        const expectedColumns = hasChoiceColumns ? 9 : (hasTKAColumn ? 7 : 6);

        if (row.length !== expectedColumns) {
          throw new Error(
            `Baris ${i + 1}: Jumlah kolom harus tepat ${expectedColumns}.`
          );
        }

        const name = row[0].trim();
        const key = normalize(name);

        if (hasChoiceColumns && key === "pilihan tka") {
          continue;
        }

        if (!name) {
          throw new Error(`Baris ${i + 1}: Nama mapel kosong.`);
        }

        if (seen.has(key)) {
          throw new Error(
            `Baris ${i + 1}: Mapel "${name}" tercantum lebih dari sekali.`
          );
        }

        const eIndex = newE.findIndex(
          subject => normalize(subject[0]) === key
        );

        const fIndex = newF.findIndex(
          subject => normalize(subject[0]) === key
        );

        const tkaIndex = newTKA.findIndex(
          subject => normalize(subject[0]) === key
        );

        if (eIndex === -1 && fIndex === -1 && tkaIndex === -1) {
          throw new Error(
            `Baris ${i + 1}: Mapel "${name}" tidak dikenal.`
          );
        }

        const values = row.slice(1, 6).map((raw, j) => {
          const value = raw.trim();

          if (value === "" || value === "-") {
            return null;
          }

          // Mendukung koma desimal, misalnya 92,5
          // jika nilainya ditulis dalam kolom CSV berkutip.
          const number = Number(value.replace(",", "."));

          if (
            !Number.isFinite(number) ||
            number < 0 ||
            number > 100
          ) {
            throw new Error(
              `Baris ${i + 1}: Nilai S${j + 1} pada "${name}" tidak valid.`
            );
          }

          return number;
        });

        // Mapel yang hanya ada di Fase E tidak boleh memiliki nilai S3-S5.
        if (eIndex !== -1 && fIndex === -1) {
          if (values.slice(2).some(value => value !== null)) {
            throw new Error(
              `Mapel "${name}" tidak tersedia di S3-S5.`
            );
          }
        }

        // Mapel yang hanya ada di Fase F tidak boleh memiliki nilai S1-S2.
        if (fIndex !== -1 && eIndex === -1) {
          if (values.slice(0, 2).some(value => value !== null)) {
            throw new Error(
              `Mapel "${name}" tidak tersedia di S1-S2.`
            );
          }
        }

        // Mapel pilihan TKA boleh tidak ada di rapor.
        if (eIndex === -1 && fIndex === -1 && tkaIndex !== -1) {
          if (values.some(value => value !== null)) {
            throw new Error(
              `Mapel TKA "${name}" tidak tersedia di kolom nilai rapor.`
            );
          }
        }

        // Jika mapel ada di kedua fase, isi kedua fase sekaligus.
        if (eIndex !== -1) {
          newE[eIndex][1] = [
            values[0],
            values[1]
          ];
        }

        if (fIndex !== -1) {
          newF[fIndex][1] = [
            values[2],
            values[3],
            values[4]
          ];
        }

        if (hasTKAColumn) {
          const rawTKA = row[6].trim();

          if (rawTKA !== "" && rawTKA !== "-") {
            if (tkaIndex === -1) {
              throw new Error(
                `Baris ${i + 1}: Nilai TKA hanya dapat diisi untuk lima mapel TKA.`
              );
            }

            const tkaValue = Number(rawTKA.replace(",", "."));

            if (!Number.isFinite(tkaValue) || tkaValue < 200 || tkaValue > 800) {
              throw new Error(
                `Baris ${i + 1}: Nilai TKA pada "${name}" harus antara 200 dan 800.`
              );
            }

            newTKA[tkaIndex][1] = tkaValue;
          }
        }

        seen.add(key);
      }

      if (seen.size === 0) {
        throw new Error("Tidak ditemukan data mata pelajaran.");
      }

      // Data baru diterapkan hanya setelah seluruh validasi berhasil.
      phaseE = newE;
      phaseF = newF;
      tka = newTKA;

      renderTables();
      calculate();

      alert(
        `Berhasil mengimpor ${seen.size} mata pelajaran.`
      );

    } catch (error) {
      alert("Gagal mengimpor CSV:\n" + error.message);
    }

    // Memungkinkan file yang sama diimpor kembali.
    event.target.value = "";
  };

  reader.onerror = function() {
    alert("File tidak dapat dibaca.");
    event.target.value = "";
  };

  reader.readAsText(file);
}


// =====================================
// EKSPOR CSV
// =====================================

function exportCSV() {
  const rows = [
    [
      "Mata Pelajaran",
      "S1",
      "S2",
      "S3",
      "S4",
      "S5",
      "Nilai TKA",
      "Mapel Pilihan 1",
      "Mapel Pilihan 2"
    ]
  ];

  // Gabungkan semua mapel tanpa duplikasi.
  const subjects = [];

  phaseE.forEach(subject => {
    if (!subjects.includes(subject[0])) {
      subjects.push(subject[0]);
    }
  });

  phaseF.forEach(subject => {
    if (!subjects.includes(subject[0])) {
      subjects.push(subject[0]);
    }
  });

  // Mapel pilihan TKA tetap diekspor walaupun tidak ada di rapor.
  tka.forEach(subject => {
    if (isTKAPlaceholder(subject[0])) {
      return;
    }

    if (!subjects.includes(subject[0])) {
      subjects.push(subject[0]);
    }
  });

  subjects.forEach(name => {
    const e = phaseE.find(subject => subject[0] === name);
    const f = phaseF.find(subject => subject[0] === name);
    const tkaSubject = tka.find(subject => subject[0] === name);

    const values = [
      e ? e[1][0] : null,
      e ? e[1][1] : null,
      f ? f[1][0] : null,
      f ? f[1][1] : null,
      f ? f[1][2] : null,
      tkaSubject ? tkaSubject[1] : null
    ];

    rows.push([
      name,
      ...values.map(value => value ?? "-"),
      "-",
      "-"
    ]);
  });

  rows.push([
    "Pilihan TKA",
    "-",
    "-",
    "-",
    "-",
    "-",
    "-",
    tka[3]?.[0] ?? "-",
    tka[4]?.[0] ?? "-"
  ]);

  // Bungkus setiap kolom dengan tanda kutip agar aman
  // untuk nama mapel yang mengandung koma atau tanda kutip.
  const csv = "\uFEFF" + rows.map(row =>
    row.map(value =>
      `"${String(value).replace(/"/g, '""')}"`
    ).join(",")
  ).join("\r\n");

  const blob = new Blob(
    [csv],
    { type: "text/csv;charset=utf-8;" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "nilai-rapor-dan-tka.csv";

  document.body.appendChild(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}


// =====================================
// INISIALISASI
// =====================================

renderTables();
calculate();
loadTKAData();

window.addEventListener("resize", drawChart);
