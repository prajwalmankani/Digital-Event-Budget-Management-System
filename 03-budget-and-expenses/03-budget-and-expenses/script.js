/**
 * ============================================================================
 * Digital Event Budget Management System — Budget & Expense Tracker
 * File: script.js
 * Description:
 *   Pure vanilla JavaScript controller for event budget monitoring,
 *   category-wise allocation tracking, expense CRUD, filtering, and
 *   localStorage persistence under key "debs_expenses".
 * ============================================================================
 */

"use strict";

/* --------------------------------------------------------------------------
   1. APPLICATION CONSTANTS & CONFIGURATION
   -------------------------------------------------------------------------- */

/** LocalStorage key required by specification */
const STORAGE_KEY = "debs_expenses";

/** Supported expense categories (must match dropdowns in index.html) */
const CATEGORIES = [
  "Venue",
  "Catering",
  "Decoration",
  "Entertainment",
  "Photography",
  "Miscellaneous"
];

/**
 * Sample events with total budgets and category-wise allocated amounts.
 * Category allocations for each event sum up to its total budget.
 */
const EVENTS = [
  {
    id: "evt-tech-fest",
    name: "Tech Fest 2026",
    budget: 200000,
    categoryAllocations: {
      Venue: 60000,
      Catering: 50000,
      Decoration: 20000,
      Entertainment: 40000,
      Photography: 15000,
      Miscellaneous: 15000
    }
  },
  {
    id: "evt-wedding",
    name: "Wedding Celebration",
    budget: 500000,
    categoryAllocations: {
      Venue: 160000,
      Catering: 150000,
      Decoration: 80000,
      Entertainment: 45000,
      Photography: 45000,
      Miscellaneous: 20000
    }
  },
  {
    id: "evt-workshop",
    name: "College Workshop",
    budget: 50000,
    categoryAllocations: {
      Venue: 15000,
      Catering: 15000,
      Decoration: 4000,
      Entertainment: 5000,
      Photography: 6000,
      Miscellaneous: 5000
    }
  }
];

/**
 * Pre-loaded dummy expenses inserted ONLY when localStorage has no
 * existing "debs_expenses" entry, so the dashboard is populated on first load.
 */
const DEFAULT_DUMMY_EXPENSES = [
  // Tech Fest 2026 (~69.75% utilized -> Green bar)
  {
    id: "exp-101",
    eventId: "evt-tech-fest",
    title: "Main Auditorium Booking",
    category: "Venue",
    amount: 55000,
    date: "2026-02-10",
    paymentMode: "UPI",
    notes: "Full-day hall reservation with AV support"
  },
  {
    id: "exp-102",
    eventId: "evt-tech-fest",
    title: "Student Lunch & Refreshments",
    category: "Catering",
    amount: 38000,
    date: "2026-02-12",
    paymentMode: "Card",
    notes: "400 meal coupons + tea counters"
  },
  {
    id: "exp-103",
    eventId: "evt-tech-fest",
    title: "Stage Backdrop & LED Lighting",
    category: "Decoration",
    amount: 16500,
    date: "2026-02-14",
    paymentMode: "UPI",
    notes: "Theme banner and truss spotlights"
  },
  {
    id: "exp-104",
    eventId: "evt-tech-fest",
    title: "Cultural Night DJ & Sound",
    category: "Entertainment",
    amount: 18000,
    date: "2026-02-15",
    paymentMode: "Cash",
    notes: "Advance paid to sound vendor"
  },
  {
    id: "exp-105",
    eventId: "evt-tech-fest",
    title: "Event Photography Team",
    category: "Photography",
    amount: 12000,
    date: "2026-02-16",
    paymentMode: "UPI",
    notes: "2 photographers for full-day coverage"
  },

  // Wedding Celebration (85% utilized -> Yellow bar)
  {
    id: "exp-201",
    eventId: "evt-wedding",
    title: "Grand Banquet Hall Rental",
    category: "Venue",
    amount: 150000,
    date: "2026-03-01",
    paymentMode: "Card",
    notes: "Includes valet parking and bridal suite"
  },
  {
    id: "exp-202",
    eventId: "evt-wedding",
    title: "Royal Buffet Catering (500 Plates)",
    category: "Catering",
    amount: 135000,
    date: "2026-03-03",
    paymentMode: "UPI",
    notes: "Welcome drinks, starters, main course"
  },
  {
    id: "exp-203",
    eventId: "evt-wedding",
    title: "Floral Mandap & Entrance Decor",
    category: "Decoration",
    amount: 70000,
    date: "2026-03-05",
    paymentMode: "UPI",
    notes: "Fresh marigold and orchid arrangements"
  },
  {
    id: "exp-204",
    eventId: "evt-wedding",
    title: "Live Sangeet Band",
    category: "Entertainment",
    amount: 35000,
    date: "2026-03-07",
    paymentMode: "Cash",
    notes: "3-hour evening performance"
  },
  {
    id: "exp-205",
    eventId: "evt-wedding",
    title: "Candid Photography & Drone Reel",
    category: "Photography",
    amount: 35000,
    date: "2026-03-08",
    paymentMode: "Card",
    notes: "Pre-wedding + ceremony package"
  },

  // College Workshop (93% utilized -> Red bar)
  {
    id: "exp-301",
    eventId: "evt-workshop",
    title: "Seminar Hall & Projector Setup",
    category: "Venue",
    amount: 14500,
    date: "2026-01-18",
    paymentMode: "UPI",
    notes: "Podium mic and dual screen rental"
  },
  {
    id: "exp-302",
    eventId: "evt-workshop",
    title: "Tea, Snacks & Working Lunch",
    category: "Catering",
    amount: 14000,
    date: "2026-01-19",
    paymentMode: "Cash",
    notes: "120 participants + guest speakers"
  },
  {
    id: "exp-303",
    eventId: "evt-workshop",
    title: "Certificates, Badges & Kits",
    category: "Miscellaneous",
    amount: 11500,
    date: "2026-01-20",
    paymentMode: "Card",
    notes: "Printed folders and participation badges"
  },
  {
    id: "exp-304",
    eventId: "evt-workshop",
    title: "Workshop Coverage Photographer",
    category: "Photography",
    amount: 6500,
    date: "2026-01-21",
    paymentMode: "UPI",
    notes: "Edited event gallery delivery"
  }
];

/* --------------------------------------------------------------------------
   2. APPLICATION STATE & DOM REFERENCES
   -------------------------------------------------------------------------- */

const state = {
  selectedEventId: EVENTS[0].id,
  selectedCategoryFilter: "All",
  expenses: []
};

const dom = {
  navToggleBtn: document.getElementById("navToggleBtn"),
  primaryNav: document.getElementById("primaryNav"),

  eventSelect: document.getElementById("eventSelect"),
  budgetExceededBanner: document.getElementById("budgetExceededBanner"),
  budgetExceededDetails: document.getElementById("budgetExceededDetails"),

  totalBudgetValue: document.getElementById("totalBudgetValue"),
  totalSpentValue: document.getElementById("totalSpentValue"),
  remainingBudgetValue: document.getElementById("remainingBudgetValue"),
  remainingCard: document.querySelector(".stat-remaining"),
  eventMetaText: document.getElementById("eventMetaText"),
  expenseCountHint: document.getElementById("expenseCountHint"),
  remainingHint: document.getElementById("remainingHint"),

  overallPercentageText: document.getElementById("overallPercentageText"),
  overallProgressTrack: document.getElementById("overallProgressTrack"),
  overallProgressFill: document.getElementById("overallProgressFill"),

  categoryBarsGrid: document.getElementById("categoryBarsGrid"),

  expenseForm: document.getElementById("expenseForm"),
  formFeedback: document.getElementById("formFeedback"),
  expenseTitle: document.getElementById("expenseTitle"),
  expenseCategory: document.getElementById("expenseCategory"),
  expenseAmount: document.getElementById("expenseAmount"),
  expenseDate: document.getElementById("expenseDate"),
  expensePaymentMode: document.getElementById("expensePaymentMode"),
  expenseNotes: document.getElementById("expenseNotes"),
  resetFormBtn: document.getElementById("resetFormBtn"),

  titleError: document.getElementById("titleError"),
  categoryError: document.getElementById("categoryError"),
  amountError: document.getElementById("amountError"),
  dateError: document.getElementById("dateError"),
  paymentModeError: document.getElementById("paymentModeError"),

  categoryFilter: document.getElementById("categoryFilter"),
  tableSubtitle: document.getElementById("tableSubtitle"),
  expenseTableBody: document.getElementById("expenseTableBody"),
  tableTotalLabel: document.getElementById("tableTotalLabel"),
  tableTotalAmount: document.getElementById("tableTotalAmount"),
  emptyTableState: document.getElementById("emptyTableState")
};

/* --------------------------------------------------------------------------
   3. LOCALSTORAGE HELPERS
   -------------------------------------------------------------------------- */

/**
 * Loads expenses from localStorage under STORAGE_KEY ("debs_expenses").
 * If no key exists yet (first visit), seeds localStorage with dummy data.
 */
function loadExpensesFromStorage() {
  try {
    const rawData = localStorage.getItem(STORAGE_KEY);

    // First open: key does not exist yet -> seed dummy expenses
    if (rawData === null) {
      const seeded = DEFAULT_DUMMY_EXPENSES.map((item) => ({ ...item }));
      saveExpensesToStorage(seeded);
      return seeded;
    }

    const parsed = JSON.parse(rawData);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    // Fallback if storage is unavailable or corrupted
    return DEFAULT_DUMMY_EXPENSES.map((item) => ({ ...item }));
  }
}

/**
 * Persists the current expenses array to localStorage.
 * @param {Array<Object>} expenses
 */
function saveExpensesToStorage(expenses) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
  } catch (error) {
    showFormFeedback("Unable to save changes to browser storage.", "error");
  }
}

/* --------------------------------------------------------------------------
   4. FORMATTING & CALCULATION HELPERS
   -------------------------------------------------------------------------- */

/**
 * Formats a numeric amount in Indian numbering style (e.g., Rs 2,00,000).
 * Keeps up to 2 decimal places only when fractional paise exist.
 * @param {number} amount
 * @returns {string}
 */
function formatIndianCurrency(amount) {
  const numericValue = Number(amount) || 0;
  const isNegative = numericValue < 0;
  const absoluteValue = Math.abs(numericValue);

  const hasDecimals = Math.round(absoluteValue * 100) % 100 !== 0;
  const formattedNumber = absoluteValue.toLocaleString("en-IN", {
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2
  });

  return isNegative ? `-Rs ${formattedNumber}` : `Rs ${formattedNumber}`;
}

/**
 * Formats an ISO date string (YYYY-MM-DD) into a readable format (DD MMM YYYY).
 * @param {string} isoDate
 * @returns {string}
 */
function formatDisplayDate(isoDate) {
  if (!isoDate) return "-";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;

  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

/**
 * Returns today's local date in YYYY-MM-DD format for the date input default.
 * @returns {string}
 */
function getTodayISO() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Determines the progress bar CSS status class from utilization percentage.
 * Rules:
 *   - Under 70%  -> status-green
 *   - 70% to 90% -> status-yellow
 *   - Above 90%  -> status-red
 * @param {number} percentage
 * @returns {string}
 */
function getUsageStatusClass(percentage) {
  if (percentage < 70) return "status-green";
  if (percentage <= 90) return "status-yellow";
  return "status-red";
}

/**
 * Finds the currently selected event configuration object.
 * @returns {Object}
 */
function getCurrentEvent() {
  return EVENTS.find((evt) => evt.id === state.selectedEventId) || EVENTS[0];
}

/**
 * Returns all expenses belonging to the currently selected event.
 * @returns {Array<Object>}
 */
function getExpensesForCurrentEvent() {
  return state.expenses.filter((exp) => exp.eventId === state.selectedEventId);
}

/* --------------------------------------------------------------------------
   5. RENDERING FUNCTIONS
   -------------------------------------------------------------------------- */

/**
 * Populates the event selector dropdown with event names and Indian-formatted budgets.
 */
function renderEventDropdown() {
  dom.eventSelect.innerHTML = "";

  EVENTS.forEach((evt) => {
    const option = document.createElement("option");
    option.value = evt.id;
    option.textContent = `${evt.name} — ${formatIndianCurrency(evt.budget)}`;
    if (evt.id === state.selectedEventId) {
      option.selected = true;
    }
    dom.eventSelect.appendChild(option);
  });
}

/**
 * Updates the Budget Allocation KPIs, progress bar, and "Budget exceeded!" banner.
 * @param {Object} currentEvent
 * @param {Array<Object>} eventExpenses
 */
function renderBudgetSummary(currentEvent, eventExpenses) {
  const totalBudget = currentEvent.budget;
  const totalSpent = eventExpenses.reduce((sum, item) => sum + Number(item.amount), 0);
  const remaining = totalBudget - totalSpent;

  const rawPercentage = totalBudget > 0 ? (totalSpent / totalBudget) * 100 : 0;
  const roundedPercentage = Math.round(rawPercentage * 10) / 10;
  const barWidth = Math.min(rawPercentage, 100);
  const statusClass = getUsageStatusClass(rawPercentage);

  // Update KPI values
  dom.totalBudgetValue.textContent = formatIndianCurrency(totalBudget);
  dom.totalSpentValue.textContent = formatIndianCurrency(totalSpent);
  dom.remainingBudgetValue.textContent = formatIndianCurrency(remaining);

  dom.eventMetaText.textContent = `${currentEvent.name} budget cap`;
  dom.expenseCountHint.textContent = `${eventExpenses.length} ${eventExpenses.length === 1 ? "expense" : "expenses"
    } recorded`;

  if (remaining < 0) {
    dom.remainingCard.classList.add("over-budget");
    dom.remainingHint.textContent = `Over budget by ${formatIndianCurrency(Math.abs(remaining))}`;
  } else {
    dom.remainingCard.classList.remove("over-budget");
    dom.remainingHint.textContent = "Available balance";
  }

  // Update overall progress bar
  dom.overallPercentageText.textContent = `${roundedPercentage}% spent`;
  dom.overallProgressFill.style.width = `${barWidth}%`;
  dom.overallProgressFill.className = `progress-fill ${statusClass}`;
  dom.overallProgressTrack.setAttribute("aria-valuenow", String(Math.round(barWidth)));

  // Show or hide the red "Budget exceeded!" banner
  if (totalSpent > totalBudget) {
    const excessAmount = totalSpent - totalBudget;
    dom.budgetExceededDetails.textContent = `Expenses for ${currentEvent.name} exceed the allocated budget by ${formatIndianCurrency(
      excessAmount
    )}.`;
    dom.budgetExceededBanner.classList.remove("hidden");
  } else {
    dom.budgetExceededBanner.classList.add("hidden");
  }
}

/**
 * Renders the 6 category-wise horizontal budget bars (allocated vs spent).
 * @param {Object} currentEvent
 * @param {Array<Object>} eventExpenses
 */
function renderCategoryBars(currentEvent, eventExpenses) {
  dom.categoryBarsGrid.innerHTML = "";

  // Aggregate spent totals per category for the selected event
  const spentByCategory = {};
  CATEGORIES.forEach((cat) => {
    spentByCategory[cat] = 0;
  });

  eventExpenses.forEach((exp) => {
    if (Object.prototype.hasOwnProperty.call(spentByCategory, exp.category)) {
      spentByCategory[exp.category] += Number(exp.amount);
    }
  });

  CATEGORIES.forEach((category) => {
    const allocated = currentEvent.categoryAllocations[category] || 0;
    const spent = spentByCategory[category] || 0;
    const rawPct = allocated > 0 ? (spent / allocated) * 100 : spent > 0 ? 100 : 0;
    const roundedPct = Math.round(rawPct);
    const barWidth = Math.min(rawPct, 100);
    const statusClass = getUsageStatusClass(rawPct);

    // Build category card safely via DOM nodes
    const card = document.createElement("div");
    card.className = "category-item";

    const topRow = document.createElement("div");
    topRow.className = "category-top";

    const nameEl = document.createElement("span");
    nameEl.className = "category-name";
    nameEl.textContent = category;

    const pctEl = document.createElement("span");
    pctEl.className = `category-pct ${statusClass}`;
    pctEl.textContent = `${roundedPct}%`;

    topRow.append(nameEl, pctEl);

    const track = document.createElement("div");
    track.className = "category-track";

    const fill = document.createElement("div");
    fill.className = `category-fill ${statusClass}`;
    fill.style.width = `${barWidth}%`;
    track.appendChild(fill);

    const amountsRow = document.createElement("div");
    amountsRow.className = "category-amounts";

    const spentSpan = document.createElement("span");
    spentSpan.textContent = "Spent: ";
    const spentStrong = document.createElement("strong");
    spentStrong.textContent = formatIndianCurrency(spent);
    spentSpan.appendChild(spentStrong);

    const allocSpan = document.createElement("span");
    allocSpan.textContent = `Allocated: ${formatIndianCurrency(allocated)}`;

    amountsRow.append(spentSpan, allocSpan);

    card.append(topRow, track, amountsRow);
    dom.categoryBarsGrid.appendChild(card);
  });
}

/**
 * Renders the filtered expense table rows and bottom total row.
 * @param {Object} currentEvent
 * @param {Array<Object>} eventExpenses
 */
function renderExpenseTable(currentEvent, eventExpenses) {
  const filter = state.selectedCategoryFilter;

  const filteredExpenses =
    filter === "All"
      ? eventExpenses
      : eventExpenses.filter((exp) => exp.category === filter);

  // Sort newest date first for clean readability
  const sortedExpenses = [...filteredExpenses].sort((a, b) =>
    String(b.date).localeCompare(String(a.date))
  );

  dom.tableSubtitle.textContent =
    filter === "All"
      ? `Showing all ${sortedExpenses.length} expense(s) for ${currentEvent.name}.`
      : `Filtered by "${filter}" — ${sortedExpenses.length} matching expense(s) in ${currentEvent.name}.`;

  dom.expenseTableBody.innerHTML = "";

  if (sortedExpenses.length === 0) {
    dom.emptyTableState.classList.remove("hidden");
  } else {
    dom.emptyTableState.classList.add("hidden");
  }

  let displayedTotal = 0;

  sortedExpenses.forEach((expense) => {
    displayedTotal += Number(expense.amount);

    const tr = document.createElement("tr");

    // Column 1: Title + optional notes
    const titleTd = document.createElement("td");
    const titleDiv = document.createElement("div");
    titleDiv.className = "expense-title-main";
    titleDiv.textContent = expense.title;
    titleTd.appendChild(titleDiv);

    if (expense.notes && expense.notes.trim() !== "") {
      const noteDiv = document.createElement("div");
      noteDiv.className = "expense-note-sub";
      noteDiv.textContent = expense.notes;
      titleTd.appendChild(noteDiv);
    }

    // Column 2: Category badge
    const categoryTd = document.createElement("td");
    const catBadge = document.createElement("span");
    catBadge.className = "badge badge-category";
    catBadge.textContent = expense.category;
    categoryTd.appendChild(catBadge);

    // Column 3: Date
    const dateTd = document.createElement("td");
    dateTd.textContent = formatDisplayDate(expense.date);

    // Column 4: Payment Mode badge
    const modeTd = document.createElement("td");
    const modeBadge = document.createElement("span");
    modeBadge.className = "badge badge-mode";
    modeBadge.textContent = expense.paymentMode;
    modeTd.appendChild(modeBadge);

    // Column 5: Amount (Indian currency)
    const amountTd = document.createElement("td");
    amountTd.className = "text-right amount-cell";
    amountTd.textContent = formatIndianCurrency(expense.amount);

    // Column 6: Delete button
    const actionTd = document.createElement("td");
    actionTd.className = "text-center";
    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "btn-delete";
    deleteBtn.textContent = "Delete";
    deleteBtn.setAttribute("aria-label", `Delete expense ${expense.title}`);
    deleteBtn.dataset.expenseId = expense.id;
    actionTd.appendChild(deleteBtn);

    tr.append(titleTd, categoryTd, dateTd, modeTd, amountTd, actionTd);
    dom.expenseTableBody.appendChild(tr);
  });

  // Update total row at bottom of table
  dom.tableTotalLabel.textContent =
    filter === "All"
      ? `Total Expenses (${currentEvent.name})`
      : `Total (${filter})`;
  dom.tableTotalAmount.textContent = formatIndianCurrency(displayedTotal);
}

/**
 * Re-renders all UI sections whenever state changes (event switch, filter, add, delete).
 */
function renderAll() {
  const currentEvent = getCurrentEvent();
  const eventExpenses = getExpensesForCurrentEvent();

  renderBudgetSummary(currentEvent, eventExpenses);
  renderCategoryBars(currentEvent, eventExpenses);
  renderExpenseTable(currentEvent, eventExpenses);
}

/* --------------------------------------------------------------------------
   6. FORM VALIDATION & INLINE FEEDBACK (NO alert())
   -------------------------------------------------------------------------- */

/**
 * Displays an inline validation error message under a specific field.
 */
function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  if (message) {
    inputEl.classList.add("input-invalid");
  } else {
    inputEl.classList.remove("input-invalid");
  }
}

/**
 * Clears all inline validation error messages on the Add Expense form.
 */
function clearAllFieldErrors() {
  setFieldError(dom.expenseTitle, dom.titleError, "");
  setFieldError(dom.expenseCategory, dom.categoryError, "");
  setFieldError(dom.expenseAmount, dom.amountError, "");
  setFieldError(dom.expenseDate, dom.dateError, "");
  setFieldError(dom.expensePaymentMode, dom.paymentModeError, "");
}

/**
 * Displays a non-blocking status banner inside the Add Expense card.
 * @param {string} message
 * @param {"success" | "error"} type
 */
function showFormFeedback(message, type) {
  dom.formFeedback.textContent = message;
  dom.formFeedback.className = `form-feedback ${type}`;
  dom.formFeedback.classList.remove("hidden");

  // Auto-hide feedback after 4 seconds
  clearTimeout(showFormFeedback.timerId);
  showFormFeedback.timerId = setTimeout(() => {
    dom.formFeedback.classList.add("hidden");
  }, 4000);
}

/**
 * Validates all Add Expense form fields and returns parsed values if valid, or null.
 * @returns {Object|null}
 */
function validateExpenseForm() {
  clearAllFieldErrors();
  let isValid = true;

  const title = dom.expenseTitle.value.trim();
  const category = dom.expenseCategory.value;
  const rawAmount = dom.expenseAmount.value.trim();
  const amount = Number(rawAmount);
  const date = dom.expenseDate.value;
  const paymentMode = dom.expensePaymentMode.value;
  const notes = dom.expenseNotes.value.trim();

  if (!title) {
    setFieldError(dom.expenseTitle, dom.titleError, "Expense title is required.");
    isValid = false;
  }

  if (!CATEGORIES.includes(category)) {
    setFieldError(dom.expenseCategory, dom.categoryError, "Please select a valid category.");
    isValid = false;
  }

  if (rawAmount === "" || Number.isNaN(amount) || !Number.isFinite(amount) || amount <= 0) {
    setFieldError(
      dom.expenseAmount,
      dom.amountError,
      "Please enter a valid positive amount greater than 0."
    );
    isValid = false;
  }

  if (!date) {
    setFieldError(dom.expenseDate, dom.dateError, "Please select an expense date.");
    isValid = false;
  }

  if (!["Cash", "UPI", "Card"].includes(paymentMode)) {
    setFieldError(
      dom.expensePaymentMode,
      dom.paymentModeError,
      "Please select Cash, UPI, or Card."
    );
    isValid = false;
  }

  if (!isValid) {
    return null;
  }

  return {
    title,
    category,
    amount: Math.round(amount * 100) / 100,
    date,
    paymentMode,
    notes
  };
}

/* --------------------------------------------------------------------------
   7. EVENT HANDLERS
   -------------------------------------------------------------------------- */

function handleEventChange(event) {
  state.selectedEventId = event.target.value;
  // Reset category filter to All when switching events for clarity
  state.selectedCategoryFilter = "All";
  dom.categoryFilter.value = "All";
  renderAll();
}

function handleFilterChange(event) {
  state.selectedCategoryFilter = event.target.value;
  renderAll();
}

function handleAddExpenseSubmit(event) {
  event.preventDefault();

  const validatedData = validateExpenseForm();
  if (!validatedData) {
    showFormFeedback("Please fix the highlighted errors before submitting.", "error");
    return;
  }

  const newExpense = {
    id: `exp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    eventId: state.selectedEventId,
    ...validatedData
  };

  state.expenses.push(newExpense);
  saveExpensesToStorage(state.expenses);

  // Reset form fields and restore today's date as default
  dom.expenseForm.reset();
  dom.expenseDate.value = getTodayISO();
  clearAllFieldErrors();

  // If user had filtered by a different category, switch filter to show the newly added expense
  if (
    state.selectedCategoryFilter !== "All" &&
    state.selectedCategoryFilter !== newExpense.category
  ) {
    state.selectedCategoryFilter = "All";
    dom.categoryFilter.value = "All";
  }

  renderAll();
  showFormFeedback(`Added "${newExpense.title}" (${formatIndianCurrency(newExpense.amount)}).`, "success");
}

function handleTableActionClick(event) {
  const deleteBtn = event.target.closest(".btn-delete");
  if (!deleteBtn) return;

  const expenseId = deleteBtn.dataset.expenseId;
  const targetExpense = state.expenses.find((exp) => exp.id === expenseId);
  if (!targetExpense) return;

  state.expenses = state.expenses.filter((exp) => exp.id !== expenseId);
  saveExpensesToStorage(state.expenses);
  renderAll();

  showFormFeedback(`Deleted "${targetExpense.title}".`, "success");
}

function handleMobileNavToggle() {
  const isOpen = dom.primaryNav.classList.toggle("open");
  dom.navToggleBtn.setAttribute("aria-expanded", String(isOpen));
}

/* --------------------------------------------------------------------------
   8. INITIALIZATION
   -------------------------------------------------------------------------- */

function initApp() {
  // Load persisted expenses (or seed defaults if localStorage is empty)
  state.expenses = loadExpensesFromStorage();

  // Populate event dropdown and default form date
  renderEventDropdown();
  dom.expenseDate.value = getTodayISO();

  // Attach event listeners
  dom.eventSelect.addEventListener("change", handleEventChange);
  dom.categoryFilter.addEventListener("change", handleFilterChange);
  dom.expenseForm.addEventListener("submit", handleAddExpenseSubmit);
  dom.expenseTableBody.addEventListener("click", handleTableActionClick);
  dom.navToggleBtn.addEventListener("click", handleMobileNavToggle);

  dom.resetFormBtn.addEventListener("click", () => {
    clearAllFieldErrors();
    dom.formFeedback.classList.add("hidden");
    // Restore today's date after browser reset completes
    setTimeout(() => {
      dom.expenseDate.value = getTodayISO();
    }, 0);
  });

  // Clear individual inline field errors as soon as user edits the field
  dom.expenseTitle.addEventListener("input", () =>
    setFieldError(dom.expenseTitle, dom.titleError, "")
  );
  dom.expenseAmount.addEventListener("input", () =>
    setFieldError(dom.expenseAmount, dom.amountError, "")
  );
  dom.expenseDate.addEventListener("change", () =>
    setFieldError(dom.expenseDate, dom.dateError, "")
  );
  dom.expenseCategory.addEventListener("change", () =>
    setFieldError(dom.expenseCategory, dom.categoryError, "")
  );
  dom.expensePaymentMode.addEventListener("change", () =>
    setFieldError(dom.expensePaymentMode, dom.paymentModeError, "")
  );

  // Initial UI render
  renderAll();
}

// Start the application once DOM is ready
document.addEventListener("DOMContentLoaded", initApp);
