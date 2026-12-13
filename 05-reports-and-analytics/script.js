/* ==========================================================================
   Digital Event Budget Management System — Reports & Analytics Script
   ========================================================================== */

// Sample data - in a real system this comes from the database
const SAMPLE_CATEGORIES = [
  { name: "Venue", budget: 220000, actual: 160000 },
  { name: "Catering", budget: 200000, actual: 135000 },
  { name: "Decoration", budget: 100000, actual: 65000 },
  { name: "Entertainment", budget: 100000, actual: 55000 },
  { name: "Photography", budget: 70000, actual: 45000 },
  { name: "Miscellaneous", budget: 60000, actual: 25000 }
];

// Sample data - in a real system this comes from the database
const SAMPLE_EVENTS = [
  { name: "Annual Tech Fest", budget: 300000, expenses: 150000 },
  { name: "Cultural Night", budget: 200000, expenses: 170000 },
  { name: "Freshers Welcome", budget: 100000, expenses: 110000 },
  { name: "Alumni Meet", budget: 150000, expenses: 55000 }
];

// Sample data - in a real system this comes from the database
const SAMPLE_MONTHLY_EXPENSES = [
  { month: "Jan", amount: 45000 },
  { month: "Feb", amount: 60000 },
  { month: "Mar", amount: 95000 },
  { month: "Apr", amount: 115000 },
  { month: "May", amount: 80000 },
  { month: "Jun", amount: 90000 }
];

const LOCAL_STORAGE_KEY = "debs_expenses";

const CHART_COLORS = {
  navy: "#0F2A44",
  navyLight: "#1E4E79",
  teal: "#14B8A6",
  tealLight: "#2DD4BF",
  amber: "#F59E0B",
  amberDark: "#D97706"
};

/**
 * Formats a numeric value into Indian currency format (e.g., Rs 2,00,000).
 * @param {number} amount
 * @returns {string}
 */
function formatINR(amount) {
  const num = Number(amount) || 0;
  const sign = num < 0 ? "-" : "";
  const formatted = Math.abs(Math.round(num)).toLocaleString("en-IN");
  return `${sign}Rs ${formatted}`;
}

/**
 * Loads expense data from localStorage ("debs_expenses") if available and valid,
 * otherwise falls back to the sample data constants above.
 * @returns {{ categories: Array, events: Array, monthly: Array, source: string }}
 */
function loadReportData() {
  const categories = SAMPLE_CATEGORIES.map((item) => ({ ...item }));
  const events = SAMPLE_EVENTS.map((item) => ({ ...item }));
  const monthly = SAMPLE_MONTHLY_EXPENSES.map((item) => ({ ...item }));

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) {
      return { categories, events, monthly, source: "sample" };
    }

    const parsed = JSON.parse(raw);

    // Case 1: Array of expense records from the Budget & Expenses module
    if (Array.isArray(parsed) && parsed.length > 0) {
      // Reset actuals before aggregating from stored records
      categories.forEach((cat) => {
        cat.actual = 0;
      });
      events.forEach((ev) => {
        ev.expenses = 0;
      });
      monthly.forEach((m) => {
        m.amount = 0;
      });

      const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];

      parsed.forEach((entry) => {
        const amount = Number(entry.amount) || 0;
        if (amount <= 0) return;

        // Match category (case-insensitive), default to Miscellaneous if unknown
        const catMatch =
          categories.find(
            (c) => c.name.toLowerCase() === String(entry.category || "").toLowerCase()
          ) || categories[categories.length - 1];
        catMatch.actual += amount;

        // Match event if provided, otherwise add to first event
        const evMatch = events.find(
          (e) => e.name.toLowerCase() === String(entry.event || entry.eventName || "").toLowerCase()
        );
        if (evMatch) {
          evMatch.expenses += amount;
        } else {
          events[0].expenses += amount;
        }

        // Match month from entry.month or entry.date (Jan - Jun)
        let monthIndex = -1;
        if (entry.month) {
          monthIndex = monthNames.findIndex(
            (m) => m.toLowerCase() === String(entry.month).slice(0, 3).toLowerCase()
          );
        } else if (entry.date) {
          const d = new Date(entry.date);
          if (!Number.isNaN(d.getTime())) {
            monthIndex = d.getMonth();
          }
        }
        if (monthIndex >= 0 && monthIndex < monthly.length) {
          monthly[monthIndex].amount += amount;
        }
      });

      return { categories, events, monthly, source: "localStorage" };
    }

    // Case 2: Structured report object saved in localStorage
    if (parsed && typeof parsed === "object" && Array.isArray(parsed.categories)) {
      return {
        categories: parsed.categories,
        events: Array.isArray(parsed.events) ? parsed.events : events,
        monthly: Array.isArray(parsed.monthly) ? parsed.monthly : monthly,
        source: "localStorage"
      };
    }
  } catch (err) {
    console.warn("Could not parse localStorage debs_expenses; using sample data.", err);
  }

  return { categories, events, monthly, source: "sample" };
}

/**
 * Updates the 4 summary cards and the CSS circular progress indicator.
 * @param {Array} categories
 */
function renderSummaryCards(categories) {
  const totalBudget = categories.reduce((sum, item) => sum + Number(item.budget || 0), 0);
  const totalExpenses = categories.reduce((sum, item) => sum + Number(item.actual || 0), 0);
  const remainingBudget = totalBudget - totalExpenses;
  const utilisationPct = totalBudget > 0 ? (totalExpenses / totalBudget) * 100 : 0;
  const clampedProgress = Math.min(Math.max(utilisationPct, 0), 100);

  document.getElementById("totalBudgetValue").textContent = formatINR(totalBudget);
  document.getElementById("totalExpensesValue").textContent = formatINR(totalExpenses);
  document.getElementById("remainingBudgetValue").textContent = formatINR(remainingBudget);

  const formattedPct = `${utilisationPct.toFixed(1)}%`;
  document.getElementById("utilisationPercentValue").textContent = formattedPct;
  document.getElementById("progressInnerText").textContent = `${Math.round(utilisationPct)}%`;

  const progressEl = document.getElementById("utilisationProgress");
  progressEl.style.setProperty("--progress", clampedProgress.toFixed(1));
  progressEl.setAttribute("aria-valuenow", Math.round(clampedProgress));
}

/**
 * Determines the budget status label and CSS badge class for an event.
 * @param {number} utilisationPct
 * @returns {{ label: string, className: string }}
 */
function getEventStatus(utilisationPct) {
  if (utilisationPct > 100) {
    return { label: "Over Budget", className: "badge-over" };
  }
  if (utilisationPct >= 80) {
    return { label: "Near Limit", className: "badge-near" };
  }
  return { label: "Under Budget", className: "badge-under" };
}

/**
 * Populates the Event-wise Report Table with rows and status badges.
 * @param {Array} events
 */
function renderEventTable(events) {
  const tbody = document.getElementById("eventReportBody");
  tbody.innerHTML = "";

  events.forEach((ev) => {
    const remaining = ev.budget - ev.expenses;
    const utilisation = ev.budget > 0 ? (ev.expenses / ev.budget) * 100 : 0;
    const status = getEventStatus(utilisation);

    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${ev.name}</strong></td>
      <td>${formatINR(ev.budget)}</td>
      <td>${formatINR(ev.expenses)}</td>
      <td>${formatINR(remaining)}</td>
      <td>${utilisation.toFixed(1)}%</td>
      <td><span class="badge ${status.className}">${status.label}</span></td>
    `;
    tbody.appendChild(row);
  });
}

/**
 * Computes and renders Category-wise Insights dynamically from data objects.
 * @param {Array} categories
 * @param {Array} events
 */
function renderInsights(categories, events) {
  const listEl = document.getElementById("insightsList");
  listEl.innerHTML = "";

  if (!categories.length || !events.length) return;

  // Find highest and lowest spending categories using reduce
  const highestCategory = categories.reduce((max, item) =>
    item.actual > max.actual ? item : max
  );

  const lowestCategory = categories.reduce((min, item) =>
    item.actual < min.actual ? item : min
  );

  // Calculate total spend and average spend per event
  const totalCategorySpend = categories.reduce((sum, item) => sum + item.actual, 0);
  const averageSpendPerEvent = totalCategorySpend / events.length;

  const highestShare =
    totalCategorySpend > 0 ? ((highestCategory.actual / totalCategorySpend) * 100).toFixed(1) : "0.0";
  const lowestShare =
    totalCategorySpend > 0 ? ((lowestCategory.actual / totalCategorySpend) * 100).toFixed(1) : "0.0";

  const insights = [
    {
      label: "Highest Spending Category",
      value: `${highestCategory.name} (${formatINR(highestCategory.actual)})`,
      detail: `Accounts for ${highestShare}% of total expenses`,
      variant: "insight-highlight"
    },
    {
      label: "Lowest Spending Category",
      value: `${lowestCategory.name} (${formatINR(lowestCategory.actual)})`,
      detail: `Accounts for ${lowestShare}% of total expenses`,
      variant: ""
    },
    {
      label: "Average Spend per Event",
      value: formatINR(averageSpendPerEvent),
      detail: `Calculated across ${events.length} events`,
      variant: "insight-amber"
    }
  ];

  insights.forEach((item) => {
    const li = document.createElement("li");
    li.className = `insight-item ${item.variant}`.trim();
    li.innerHTML = `
      <span class="insight-label">${item.label}</span>
      <span class="insight-value">${item.value}</span>
      <span class="insight-detail">${item.detail}</span>
    `;
    listEl.appendChild(li);
  });
}

/**
 * Displays fallback text inside all chart containers if Chart.js failed to load.
 */
function showChartFallbacks() {
  const pairs = [
    ["budgetVsActualChart", "budgetVsActualFallback"],
    ["categoryExpenseChart", "categoryExpenseFallback"],
    ["monthlyTrendChart", "monthlyTrendFallback"]
  ];

  pairs.forEach(([canvasId, fallbackId]) => {
    const canvas = document.getElementById(canvasId);
    const fallback = document.getElementById(fallbackId);
    if (canvas) canvas.hidden = true;
    if (fallback) fallback.hidden = false;
  });
}

/**
 * Renders all three Chart.js charts (Bar, Doughnut, and Line).
 * @param {{ categories: Array, monthly: Array }} data
 */
function renderCharts(data) {
  if (typeof Chart === "undefined") {
    showChartFallbacks();
    return;
  }

  const categoryLabels = data.categories.map((c) => c.name);
  const categoryBudgets = data.categories.map((c) => c.budget);
  const categoryActuals = data.categories.map((c) => c.actual);

  // Chart 1: Budget vs Actual Spend (Bar Chart)
  new Chart(document.getElementById("budgetVsActualChart"), {
    type: "bar",
    data: {
      labels: categoryLabels,
      datasets: [
        {
          label: "Allocated Budget",
          data: categoryBudgets,
          backgroundColor: CHART_COLORS.navy,
          borderRadius: 6
        },
        {
          label: "Actual Spend",
          data: categoryActuals,
          backgroundColor: CHART_COLORS.teal,
          borderRadius: 6
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Budget vs Actual Spend by Category",
          color: CHART_COLORS.navy,
          font: { size: 15, weight: "bold" }
        },
        legend: {
          position: "top"
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatINR(ctx.raw)}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => formatINR(value)
          }
        }
      }
    }
  });

  // Chart 2: Expense by Category (Doughnut Chart)
  new Chart(document.getElementById("categoryExpenseChart"), {
    type: "doughnut",
    data: {
      labels: categoryLabels,
      datasets: [
        {
          label: "Expenses",
          data: categoryActuals,
          backgroundColor: [
            CHART_COLORS.navy,
            CHART_COLORS.teal,
            CHART_COLORS.amber,
            CHART_COLORS.navyLight,
            CHART_COLORS.tealLight,
            CHART_COLORS.amberDark
          ],
          borderWidth: 2,
          borderColor: "#ffffff"
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Expense Share by Category",
          color: CHART_COLORS.navy,
          font: { size: 15, weight: "bold" }
        },
        legend: {
          position: "bottom"
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.label}: ${formatINR(ctx.raw)}`
          }
        }
      }
    }
  });

  // Chart 3: Monthly Expense Trend (Line Chart for Jan - Jun)
  new Chart(document.getElementById("monthlyTrendChart"), {
    type: "line",
    data: {
      labels: data.monthly.map((m) => m.month),
      datasets: [
        {
          label: "Monthly Expenses",
          data: data.monthly.map((m) => m.amount),
          borderColor: CHART_COLORS.teal,
          backgroundColor: "rgba(20, 184, 166, 0.14)",
          pointBackgroundColor: CHART_COLORS.navy,
          pointBorderColor: "#ffffff",
          pointRadius: 5,
          tension: 0.3,
          fill: true
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        title: {
          display: true,
          text: "Monthly Expense Trend (Jan - Jun)",
          color: CHART_COLORS.navy,
          font: { size: 15, weight: "bold" }
        },
        legend: {
          position: "top"
        },
        tooltip: {
          callbacks: {
            label: (ctx) => `${ctx.dataset.label}: ${formatINR(ctx.raw)}`
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: (value) => formatINR(value)
          }
        }
      }
    }
  });
}

/**
 * Sets up UI event listeners (print button and mobile navigation toggle).
 */
function setupEventListeners() {
  const printBtn = document.getElementById("printReportBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      window.print();
    });
  }

  const navToggle = document.getElementById("navToggle");
  const navLinks = document.getElementById("navLinks");
  if (navToggle && navLinks) {
    navToggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });
  }
}

// Initialize the Reports & Analytics page once DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  const reportData = loadReportData();

  const sourceNote = document.getElementById("dataSourceNote");
  if (sourceNote) {
    sourceNote.textContent =
      reportData.source === "localStorage"
        ? "Showing live data loaded from localStorage (debs_expenses)."
        : "Showing sample report data (no saved expenses found in localStorage).";
  }

  renderSummaryCards(reportData.categories);
  renderEventTable(reportData.events);
  renderInsights(reportData.categories, reportData.events);
  renderCharts(reportData);
  setupEventListeners();
});
