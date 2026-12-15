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
  ["Fisika", [null, null, null]],
  ["Kimia", [null, null, null]],
  ["Biologi", [null, null, null]],
  ["Matematika Tingkat Lanjut", [null, null, null]],
  ["Informatika", [null, null, null]]
];

let phaseE = cloneData(initialE);
let phaseF = cloneData(initialF);

function cloneData(data) {
  return data.map(subject => [
    subject[0],
    [...subject[1]]
  ]);
}


// =====================================
// ELEMEN HTML
// =====================================

const csvFile = document.getElementById("csvFile");
const importBtn = document.getElementById("importBtn");
const exportBtn = document.getElementById("exportBtn");

importBtn.addEventListener("click", () => {
  csvFile.click();
});

exportBtn.addEventListener("click", exportCSV);

csvFile.addEventListener("change", importCSV);


// =====================================
// TABEL
// =====================================

function renderTables() {
  const eBody = document.getElementById("phaseE");
  const fBody = document.getElementById("phaseF");

  eBody.innerHTML = "";
  fBody.innerHTML = "";

  phaseE.forEach((subject, i) => {
    const tr = document.createElement("tr");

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

  drawChart();
}


// =====================================
// GRAFIK
// =====================================

function drawChart() {
  const canvas = document.getElementById("chart");
  const ctx = canvas.getContext("2d");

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
  ctx.fillStyle = "#718096";

  for (let i = 0; i <= 4; i++) {
    const value = min + ((max - min) * i / 4);
    const yy = y(value);

    ctx.beginPath();
    ctx.strokeStyle = "#e8edf5";
    ctx.moveTo(left, yy);
    ctx.lineTo(width - right, yy);
    ctx.stroke();

    ctx.fillStyle = "#718096";
    ctx.fillText(value.toFixed(0), left - 8, yy);
  }

  // Label semester
  ctx.textAlign = "center";
  ctx.textBaseline = "top";

  for (let i = 0; i < 5; i++) {
    ctx.fillStyle = "#718096";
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

  drawLine(all, "#4969d8", false);
  drawLine(eligible, "#16865b", true);
}


// =====================================
// MEMBACA CSV
// =====================================

function parseCSV(text) {
  const rows = [];
  let row = [];
  let field = "";
  let quoted = false;

  text = text.replace(/^\uFEFF/, "");

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const next = text[i + 1];

    if (char === '"' && quoted && next === '"') {
      field += '"';
      i++;
    } else if (char === '"') {
      quoted = !quoted;
    } else if (char === "," && !quoted) {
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

      if (
        header.length !== 6 ||
        expected.some((value, i) => header[i] !== value)
      ) {
        throw new Error(
          "Format kolom tidak sesuai. Gunakan format Mata Pelajaran,S1,S2,S3,S4,S5."
        );
      }

      const newE = cloneData(initialE);
      const newF = cloneData(initialF);

      const seen = new Set();

      const normalize = value =>
        value.trim().toLowerCase();

      for (let i = 1; i < rows.length; i++) {
        const row = rows[i];

        if (row.length !== 6) {
          throw new Error(
            `Baris ${i + 1}: Jumlah kolom harus tepat 6.`
          );
        }

        const name = row[0].trim();
        const key = normalize(name);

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

        if (eIndex === -1 && fIndex === -1) {
          throw new Error(
            `Baris ${i + 1}: Mapel "${name}" tidak dikenal.`
          );
        }

        const values = row.slice(1).map((raw, j) => {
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

        seen.add(key);
      }

      if (seen.size === 0) {
        throw new Error("Tidak ditemukan data mata pelajaran.");
      }

      // Data baru diterapkan hanya setelah seluruh validasi berhasil.
      phaseE = newE;
      phaseF = newF;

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
    ["Mata Pelajaran", "S1", "S2", "S3", "S4", "S5"]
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

  subjects.forEach(name => {
    const e = phaseE.find(subject => subject[0] === name);
    const f = phaseF.find(subject => subject[0] === name);

    const values = [
      e ? e[1][0] : null,
      e ? e[1][1] : null,
      f ? f[1][0] : null,
      f ? f[1][1] : null,
      f ? f[1][2] : null
    ];

    rows.push([
      name,
      ...values.map(value => value ?? "-")
    ]);
  });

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
  link.download = "nilai-rapor.csv";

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

window.addEventListener("resize", drawChart);