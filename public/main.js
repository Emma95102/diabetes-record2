// localStorage key
const STORAGE_KEY = "bloodSugarRecords";

function loadRecords() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("parse error", e);
    return [];
  }
}

function saveRecords(records) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// 依血糖值給狀態與文字
function getStatus(value) {
  const v = Number(value);
  if (isNaN(v)) return { label: "-", className: "" };

  // 不同醫院建議會略不同，這裡用一個大概的範圍
  if (v < 70) {
    return { label: "偏低", className: "status-low" };
  } else if (v <= 180) {
    return { label: "正常範圍", className: "status-normal" };
  } else {
    return { label: "偏高", className: "status-high" };
  }
}

// 渲染表格
function renderTable() {
  const tbody = document.getElementById("recordBody");
  const records = loadRecords();

  // 依日期時間排序（新到舊）
  records.sort((a, b) => {
    const ad = a.date + " " + (a.timePart || "");
    const bd = b.date + " " + (b.timePart || "");
    return ad < bd ? 1 : -1;
  });

  tbody.innerHTML = "";

  if (records.length === 0) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 5;
    td.textContent = "目前尚無紀錄，請先在上方新增一筆血糖紀錄。";
    td.style.textAlign = "center";
    tr.appendChild(td);
    tbody.appendChild(tr);
    return;
  }

  records.forEach((r) => {
    const tr = document.createElement("tr");
    const status = getStatus(r.value);

    tr.innerHTML = `
      <td>${r.date || ""}</td>
      <td>${r.timePart || ""}</td>
      <td>${r.value} mg/dL</td>
      <td class="${status.className}">${status.label}</td>
      <td>${r.note || ""}</td>
    `;
    tbody.appendChild(tr);
  });
}

// 設定今天日期為預設
function setToday() {
  const dateInput = document.getElementById("date");
  const today = new Date();
  const yyyy = today.getFullYear();
  const mm = String(today.getMonth() + 1).padStart(2, "0");
  const dd = String(today.getDate()).padStart(2, "0");
  dateInput.value = `${yyyy}-${mm}-${dd}`;
}

document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("bloodForm");
  const messageEl = document.getElementById("message");
  const clearAllBtn = document.getElementById("clearAll");

  setToday();
  renderTable();

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    messageEl.textContent = "";
    messageEl.className = "message";

    const date = document.getElementById("date").value;
    const timePart = document.getElementById("timePart").value;
    const value = document.getElementById("value").value.trim();
    const note = document.getElementById("note").value.trim();

    if (!date || !timePart || !value) {
      messageEl.textContent = "請先把「日期、時段、血糖值」填寫完成。";
      messageEl.classList.add("error");
      return;
    }

    const num = Number(value);
    if (isNaN(num) || num <= 0) {
      messageEl.textContent = "請輸入正確的血糖數值。";
      messageEl.classList.add("error");
      return;
    }

    const records = loadRecords();
    records.push({
      date,
      timePart,
      value: num,
      note,
      createdAt: new Date().toISOString(),
    });
    saveRecords(records);
    renderTable();

    form.reset();
    setToday(); // 日期仍預設今天
    messageEl.textContent = "已儲存這筆血糖紀錄。";
    messageEl.classList.add("success");
  });

  clearAllBtn.addEventListener("click", () => {
    const ok = window.confirm("確定要清除全部血糖紀錄嗎？這個動作無法復原。");
    if (!ok) return;
    localStorage.removeItem(STORAGE_KEY);
    renderTable();
  });
});
