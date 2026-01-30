const STORAGE_KEY = "ft_transactions_v1";
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
let chart;

const txForm = document.getElementById("txForm");
const titleEl = document.getElementById("title");
const amountEl = document.getElementById("amount");
const typeEl = document.getElementById("type");
const dateEl = document.getElementById("date");
const txBody = document.getElementById("txBody");
const totalIncomeEl = document.getElementById("totalIncome");
const totalExpenseEl = document.getElementById("totalExpense");
const balanceEl = document.getElementById("balance");
const clearAllBtn = document.getElementById("clearAll");
const searchEl = document.getElementById("search");
const sortEl = document.getElementById("sort");
const chartTypeEl = document.getElementById("chartType");
const chatLog = document.getElementById("chatLog");

dateEl.valueAsDate = new Date();

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function formatINR(n) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 2 }).format(n);
}

function addLogMessage(msg) {
  const p = document.createElement("p");
  p.textContent = msg;
  chatLog.appendChild(p);
  chatLog.scrollTop = chatLog.scrollHeight; 
}

function renderSummary() {
  const income = transactions.filter(t => t.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((a, b) => a + b.amount, 0);
  const balance = income - expense;

  totalIncomeEl.textContent = `₹${formatINR(income)}`;
  totalExpenseEl.textContent = `₹${formatINR(expense)}`;
  balanceEl.textContent = `₹${formatINR(balance)}`;
}

function renderList() {
  const q = searchEl.value.trim().toLowerCase();
  let list = [...transactions];

  const s = sortEl.value;
  if (s === "latest") list.sort((a, b) => b.date - a.date);
  if (s === "oldest") list.sort((a, b) => a.date - b.date);
  if (s === "high") list.sort((a, b) => b.amount - a.amount);
  if (s === "low") list.sort((a, b) => a.amount - b.amount);

  if (q) list = list.filter(t => t.title.toLowerCase().includes(q));

  txBody.innerHTML = list.map(t => `
    <tr>
      <td>${t.title}</td>
      <td><span class="badge ${t.type}">${t.type}</span></td>
      <td>₹${formatINR(t.amount)}</td>
      <td>${new Date(t.date).toLocaleDateString()}</td>
      <td><button class="action" data-del="${t.id}">Delete</button></td>
    </tr>
  `).join("");
}

function renderChart() {
  const ctx = document.getElementById("monthlyChart").getContext("2d");
  const income = transactions.filter(t => t.type === "income").reduce((a, b) => a + b.amount, 0);
  const expense = transactions.filter(t => t.type === "expense").reduce((a, b) => a + b.amount, 0);

  if (chart) chart.destroy();

  const chartType = chartTypeEl.value;
  const isPie = chartType === "pie";

  chart = new Chart(ctx, {
    type: chartType,
    data: {
      labels: ["Income", "Expense"],
      datasets: [{
        label: isPie ? undefined : "Finance Summary",
        data: [income, expense],
        backgroundColor: isPie
          ? ["#3b82f6", "#ef4444"]
          : ["#00FF88", "#FF4444"],
        borderColor: isPie
          ? ["#1e40af", "#7f1d1d"]
          : ["#00FF88", "#FF4444"],
        borderWidth: 2,
        pointBackgroundColor: isPie
          ? undefined
          : ["#00FF88", "#FF4444"],
        tension: isPie ? 0 : 0.3
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          labels: {
            color: "#fff"
          }
        }
      },
      scales: isPie ? {} : {
        x: {
          ticks: { color: "#fff" },
          grid: { color: "#333" }
        },
        y: {
          beginAtZero: true,
          ticks: { color: "#fff" },
          grid: { color: "#333" }
        }
      }
    }
  });
}

function refreshUI() {
  renderSummary();
  renderList();
  renderChart();
  save();
}

txForm.onsubmit = e => {
  e.preventDefault();
  const title = titleEl.value.trim();
  const amount = parseFloat(amountEl.value);
  const type = typeEl.value;
  const date = new Date(dateEl.value).getTime();

  if (!title || isNaN(amount) || !type || !date) return;

  transactions.push({ id: Date.now(), title, amount, type, date });

  addLogMessage(`➕ ${type.toUpperCase()} added: "${title}" ₹${formatINR(amount)}`);

  txForm.reset();
  dateEl.valueAsDate = new Date();
  refreshUI();
};

txBody.onclick = e => {
  if (e.target.dataset.del) {
    const deletedTx = transactions.find(t => t.id == e.target.dataset.del);
    if (deletedTx) {
      addLogMessage(`🗑️ Deleted ${deletedTx.type.toUpperCase()}: "${deletedTx.title}" ₹${formatINR(deletedTx.amount)}`);
    }
    transactions = transactions.filter(t => t.id != e.target.dataset.del);
    refreshUI();
  }
};

clearAllBtn.onclick = () => {
  if (confirm("Clear all transactions?")) {
    transactions = [];
    addLogMessage("🧹 All transactions cleared.");
    refreshUI();
  }
};

searchEl.oninput = renderList;
sortEl.onchange = renderList;
chartTypeEl.onchange = renderChart;

refreshUI();
