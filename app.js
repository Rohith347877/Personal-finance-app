// ===================== USERS =====================
function getUsers() {
  return JSON.parse(localStorage.getItem("users")) || {};
}
function saveUsers(users) {
  localStorage.setItem("users", JSON.stringify(users));
}
function setCurrentUser(username) {
  localStorage.setItem("currentUser", username);
}
function getCurrentUser() {
  return localStorage.getItem("currentUser");
}

// ===================== LOGIN =====================
const loginBtn = document.getElementById("login-btn");
if (loginBtn) {
  loginBtn.addEventListener("click", () => {
    const uname = document.getElementById("login-username").value.trim();
    const pwd = document.getElementById("login-password").value.trim();
    const users = getUsers();

    if (users[uname] && users[uname] === pwd) {
      setCurrentUser(uname);
      window.location.href = "dashboard.html"; // redirect to app
    } else {
      alert("Invalid login credentials!");
    }
  });
}

// ===================== SIGNUP =====================
const signupBtn = document.getElementById("signup-btn");
if (signupBtn) {
  signupBtn.addEventListener("click", () => {
    const uname = document.getElementById("signup-username").value.trim();
    const pwd = document.getElementById("signup-password").value.trim();
    const users = getUsers();

    if (!uname || !pwd) {
      alert("Enter username & password!");
      return;
    }
    if (users[uname]) {
      alert("User already exists!");
      return;
    }

    users[uname] = pwd;
    saveUsers(users);
    setCurrentUser(uname);
    window.location.href = "dashboard.html"; // redirect after signup
  });
}

// ===================== LOGOUT =====================
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("currentUser");
    window.location.href = "index.html";
  });
}

// ===================== DASHBOARD =====================
const app = document.getElementById("app");
if (app) {
  const uname = getCurrentUser();
  if (!uname) {
    window.location.href = "index.html"; // not logged in
  }

  const totalExpensesEl = document.getElementById("total-expenses");
  const remainingBudgetEl = document.getElementById("remaining-budget");
  const currentBudgetEl = document.getElementById("current-budget");
  const expenseList = document.getElementById("expense-list");
  const expenseChartCtx = document.getElementById("expenseChart");

  let chart;

  function getUserData() {
    return JSON.parse(localStorage.getItem(uname + "_data")) || {
      budget: 0,
      expenses: []
    };
  }
  function saveUserData(data) {
    localStorage.setItem(uname + "_data", JSON.stringify(data));
  }

  function render() {
    const data = getUserData();
    let total = data.expenses.reduce((sum, e) => sum + e.amount, 0);
    totalExpensesEl.textContent = total;
    remainingBudgetEl.textContent = data.budget - total;
    currentBudgetEl.textContent = data.budget;

    // Expense list
    expenseList.innerHTML = "";
    data.expenses.forEach((e, i) => {
      const li = document.createElement("li");
      li.textContent = `${e.name} - ₹${e.amount} (${e.category})`;
      expenseList.appendChild(li);
    });

    // Chart
    if (chart) chart.destroy();
    chart = new Chart(expenseChartCtx, {
      type: "pie",
      data: {
        labels: [...new Set(data.expenses.map(e => e.category))],
        datasets: [{
          data: Object.values(
            data.expenses.reduce((acc, e) => {
              acc[e.category] = (acc[e.category] || 0) + e.amount;
              return acc;
            }, {})
          ),
          backgroundColor: ["#4caf50", "#2196f3", "#ff9800", "#9c27b0", "#f44336"]
        }]
      }
    });
  }

  // Add expense
  const addBtn = document.getElementById("add-expense-btn");
  addBtn.addEventListener("click", () => {
    const name = document.getElementById("expense-name").value;
    const amount = parseFloat(document.getElementById("expense-amount").value);
    const category = document.getElementById("expense-category").value;

    if (!name || !amount) return alert("Enter valid details");

    const data = getUserData();
    data.expenses.push({ name, amount, category });
    saveUserData(data);
    render();
  });

  // Set budget
  const setBudgetBtn = document.getElementById("set-budget-btn");
  setBudgetBtn.addEventListener("click", () => {
    const budget = parseFloat(document.getElementById("budget-amount").value);
    if (!budget) return alert("Enter valid budget");

    const data = getUserData();
    data.budget = budget;
    saveUserData(data);
    render();
  });

  // Export Data
  const exportBtn = document.getElementById("export-btn");
  exportBtn.addEventListener("click", () => {
    const data = getUserData();
    document.getElementById("export-data").textContent = JSON.stringify(data, null, 2);
  });

  // Reset
  const resetBtn = document.getElementById("reset-btn");
  resetBtn.addEventListener("click", () => {
    if (confirm("Are you sure you want to reset all data?")) {
      saveUserData({ budget: 0, expenses: [] });
      render();
    }
  });

  // Tabs
  const tabs = document.querySelectorAll("nav button");
  tabs.forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(tab => tab.classList.add("hidden"));
      document.getElementById(btn.dataset.tab).classList.remove("hidden");
    });
  });

  render();
}
