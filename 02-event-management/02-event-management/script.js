/* ==========================================================================
   Digital Event Budget Management System - Events Module (script.js)
   Handles:
     1. LocalStorage persistence under key "debs_events"
     2. Initial seeding of 4 sample events on first run
     3. Inline form validation (no alert() calls)
     4. Create, Read, Update (Edit), and Delete (with confirmation modal)
     5. Live search by event name + filter by event type
     6. Summary strip calculations (Total Events, Total Budget, Upcoming)
   ========================================================================== */

(function () {
  "use strict";

  // Key used in browser localStorage to persist events as a JSON array
  const STORAGE_KEY = "debs_events";

  // Pre-loaded dummy events shown when localStorage has no saved data yet
  const DEFAULT_EVENTS = [
    {
      id: "evt-1",
      name: "Tech Fest 2026",
      type: "College Fest",
      date: "2026-12-28",
      venue: "Main Auditorium, Moodbidri",
      guests: 500,
      budget: 150000,
      description: "Annual inter-college technical symposium featuring coding contests, hackathons, and robotics."
    },
    {
      id: "evt-2",
      name: "Annual Day Celebration",
      type: "Corporate",
      date: "2027-01-18",
      venue: "Town Hall Convention Center",
      guests: 350,
      budget: 120000,
      description: "Year-end awards ceremony, keynote speeches, and dinner banquet."
    },
    {
      id: "evt-3",
      name: "Workshop on AI",
      type: "Seminar",
      date: "2027-02-10",
      venue: "CS Seminar Hall, Block B",
      guests: 120,
      budget: 35000,
      description: "Hands-on session covering machine learning fundamentals and generative AI tools."
    },
    {
      id: "evt-4",
      name: "Cultural Fest",
      type: "College Fest",
      date: "2027-03-22",
      venue: "Open Air Amphitheatre",
      guests: 800,
      budget: 220000,
      description: "Music, dance, drama, and art competitions across departments."
    }
  ];

  // Application state
  let events = [];
  let editingEventId = null;
  let pendingDeleteId = null;

  // DOM References - Navigation
  const navToggle = document.getElementById("nav-toggle");
  const primaryNav = document.getElementById("primary-nav");

  // DOM References - Summary Strip
  const totalEventsEl = document.getElementById("total-events");
  const totalBudgetEl = document.getElementById("total-budget");
  const upcomingEventsEl = document.getElementById("upcoming-events");

  // DOM References - Form & Validation
  const eventForm = document.getElementById("event-form");
  const formHeading = document.getElementById("form-heading");
  const formFeedback = document.getElementById("form-feedback");
  const nameInput = document.getElementById("event-name");
  const typeInput = document.getElementById("event-type");
  const dateInput = document.getElementById("event-date");
  const venueInput = document.getElementById("event-venue");
  const guestsInput = document.getElementById("event-guests");
  const budgetInput = document.getElementById("event-budget");
  const descriptionInput = document.getElementById("event-description");
  const submitBtn = document.getElementById("submit-btn");
  const cancelEditBtn = document.getElementById("cancel-edit-btn");

  const errorName = document.getElementById("error-name");
  const errorDate = document.getElementById("error-date");
  const errorGuests = document.getElementById("error-guests");
  const errorBudget = document.getElementById("error-budget");

  // DOM References - Search, Filter & List
  const searchInput = document.getElementById("search-input");
  const filterTypeSelect = document.getElementById("filter-type");
  const resultsCountEl = document.getElementById("results-count");
  const eventsGrid = document.getElementById("events-grid");
  const emptyStateEl = document.getElementById("empty-state");

  // DOM References - Delete Confirmation Modal
  const deleteModal = document.getElementById("delete-modal");
  const modalMessage = document.getElementById("modal-message");
  const cancelDeleteBtn = document.getElementById("cancel-delete-btn");
  const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

  /* ------------------------------------------------------------------------
     1. STORAGE HELPERS
     ------------------------------------------------------------------------ */

  /**
   * Loads events from localStorage.
   * If the key does not exist yet (first run), seeds the 4 default events.
   */
  function loadEvents() {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      events = DEFAULT_EVENTS.map((evt) => ({ ...evt }));
      saveEvents();
      return;
    }

    try {
      const parsed = JSON.parse(raw);
      events = Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      // Fallback to empty array if stored JSON is corrupted
      events = [];
    }
  }

  /**
   * Saves the current events array as JSON in localStorage.
   */
  function saveEvents() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
  }

  /* ------------------------------------------------------------------------
     2. FORMATTING & ESCAPING HELPERS
     ------------------------------------------------------------------------ */

  /**
   * Formats a YYYY-MM-DD date string into a readable format like "28 Dec 2026".
   */
  function formatDate(dateStr) {
    if (!dateStr) return "Not set";
    const [year, month, day] = dateStr.split("-").map(Number);
    const dateObj = new Date(year, month - 1, day);
    if (Number.isNaN(dateObj.getTime())) return dateStr;

    return dateObj.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric"
    });
  }

  /**
   * Formats a numeric budget in Indian Rupees (e.g., "Rs. 1,50,000").
   */
  function formatCurrency(amount) {
    const num = Number(amount) || 0;
    return "Rs. " + num.toLocaleString("en-IN");
  }

  /**
   * Maps an event type string to its CSS badge class.
   */
  function getBadgeClass(type) {
    const map = {
      Wedding: "badge-wedding",
      Corporate: "badge-corporate",
      Birthday: "badge-birthday",
      Seminar: "badge-seminar",
      "College Fest": "badge-college-fest",
      Other: "badge-other"
    };
    return map[type] || "badge-other";
  }

  /**
   * Escapes HTML special characters to safely insert user text into templates.
   */
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Returns true if the given YYYY-MM-DD date is strictly in the future
   * compared to today's local date.
   */
  function isUpcomingDate(dateStr) {
    if (!dateStr) return false;
    const now = new Date();
    const todayStr = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, "0"),
      String(now.getDate()).padStart(2, "0")
    ].join("-");
    return dateStr > todayStr;
  }

  /* ------------------------------------------------------------------------
     3. VALIDATION & INLINE FEEDBACK
     ------------------------------------------------------------------------ */

  function clearValidationErrors() {
    errorName.textContent = "";
    errorDate.textContent = "";
    errorGuests.textContent = "";
    errorBudget.textContent = "";

    nameInput.classList.remove("input-error");
    dateInput.classList.remove("input-error");
    guestsInput.classList.remove("input-error");
    budgetInput.classList.remove("input-error");
  }

  function showFormFeedback(message, type) {
    formFeedback.textContent = message;
    formFeedback.className = `form-feedback ${type}`;
    formFeedback.hidden = false;
  }

  function hideFormFeedback() {
    formFeedback.hidden = true;
    formFeedback.textContent = "";
  }

  /**
   * Validates form fields and displays inline messages.
   * Rules:
   * - Event Name: required
   * - Date: required
   * - Total Budget: required and > 0
   * - Expected Guests: if provided, must be a positive number (> 0)
   */
  function validateForm() {
    clearValidationErrors();
    let isValid = true;

    const nameVal = nameInput.value.trim();
    const dateVal = dateInput.value.trim();
    const guestsRaw = guestsInput.value.trim();
    const budgetRaw = budgetInput.value.trim();

    if (!nameVal) {
      errorName.textContent = "Event name is required.";
      nameInput.classList.add("input-error");
      isValid = false;
    }

    if (!dateVal) {
      errorDate.textContent = "Event date is required.";
      dateInput.classList.add("input-error");
      isValid = false;
    }

    if (!budgetRaw) {
      errorBudget.textContent = "Total budget is required.";
      budgetInput.classList.add("input-error");
      isValid = false;
    } else if (Number(budgetRaw) <= 0 || Number.isNaN(Number(budgetRaw))) {
      errorBudget.textContent = "Budget must be a positive number.";
      budgetInput.classList.add("input-error");
      isValid = false;
    }

    if (guestsRaw !== "") {
      const guestsNum = Number(guestsRaw);
      if (guestsNum <= 0 || !Number.isInteger(guestsNum)) {
        errorGuests.textContent = "Expected guests must be a positive whole number.";
        guestsInput.classList.add("input-error");
        isValid = false;
      }
    }

    return isValid;
  }

  /* ------------------------------------------------------------------------
     4. RENDERING (SUMMARY STRIP + EVENT CARDS)
     ------------------------------------------------------------------------ */

  function renderSummary() {
    const totalCount = events.length;
    const totalBudget = events.reduce((sum, evt) => sum + (Number(evt.budget) || 0), 0);
    const upcomingCount = events.filter((evt) => isUpcomingDate(evt.date)).length;

    totalEventsEl.textContent = String(totalCount);
    totalBudgetEl.textContent = formatCurrency(totalBudget);
    upcomingEventsEl.textContent = String(upcomingCount);
  }

  function getFilteredEvents() {
    const query = searchInput.value.trim().toLowerCase();
    const selectedType = filterTypeSelect.value;

    return events.filter((evt) => {
      const matchesName = evt.name.toLowerCase().includes(query);
      const matchesType = selectedType === "All" || evt.type === selectedType;
      return matchesName && matchesType;
    });
  }

  function renderEvents() {
    const filtered = getFilteredEvents();
    resultsCountEl.textContent = `${filtered.length} ${filtered.length === 1 ? "event" : "events"}`;

    if (filtered.length === 0) {
      eventsGrid.innerHTML = "";
      emptyStateEl.hidden = false;
      return;
    }

    emptyStateEl.hidden = true;

    eventsGrid.innerHTML = filtered
      .map((evt) => {
        const badgeClass = getBadgeClass(evt.type);
        const venueText = evt.venue ? escapeHtml(evt.venue) : "Not specified";
        const guestsText = evt.guests ? `${Number(evt.guests).toLocaleString("en-IN")}` : "N/A";
        const descHtml = evt.description
          ? `<p class="event-description">${escapeHtml(evt.description)}</p>`
          : "";

        return `
          <article class="event-card" data-id="${escapeHtml(evt.id)}">
            <div>
              <div class="event-card-top">
                <h3 class="event-title">${escapeHtml(evt.name)}</h3>
                <span class="type-badge ${badgeClass}">${escapeHtml(evt.type)}</span>
              </div>
            </div>

            <div class="event-meta">
              <div class="meta-item">
                <span class="meta-label">Date</span>
                <span class="meta-value">${formatDate(evt.date)}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Budget</span>
                <span class="meta-value budget-highlight">${formatCurrency(evt.budget)}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Venue / City</span>
                <span class="meta-value">${venueText}</span>
              </div>
              <div class="meta-item">
                <span class="meta-label">Expected Guests</span>
                <span class="meta-value">${guestsText}</span>
              </div>
            </div>

            ${descHtml}

            <div class="event-card-actions">
              <button type="button" class="btn btn-edit" data-action="edit" data-id="${escapeHtml(evt.id)}">
                Edit
              </button>
              <button type="button" class="btn btn-delete" data-action="delete" data-id="${escapeHtml(evt.id)}">
                Delete
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function refreshUI() {
    renderSummary();
    renderEvents();
  }

  /* ------------------------------------------------------------------------
     5. CREATE, EDIT & DELETE HANDLERS
     ------------------------------------------------------------------------ */

  function resetFormMode() {
    editingEventId = null;
    eventForm.reset();
    typeInput.value = "College Fest";
    formHeading.textContent = "Create New Event";
    submitBtn.textContent = "Create Event";
    cancelEditBtn.hidden = true;
    clearValidationErrors();
  }

  function handleFormSubmit(e) {
    e.preventDefault();
    hideFormFeedback();

    if (!validateForm()) {
      showFormFeedback("Please fix the highlighted errors before saving.", "error");
      return;
    }

    const eventData = {
      name: nameInput.value.trim(),
      type: typeInput.value,
      date: dateInput.value.trim(),
      venue: venueInput.value.trim(),
      guests: guestsInput.value.trim() ? Number(guestsInput.value.trim()) : null,
      budget: Number(budgetInput.value.trim()),
      description: descriptionInput.value.trim()
    };

    if (editingEventId) {
      // Update existing event in place without duplicating it
      const index = events.findIndex((evt) => evt.id === editingEventId);
      if (index !== -1) {
        events[index] = { id: editingEventId, ...eventData };
        saveEvents();
        refreshUI();
        resetFormMode();
        showFormFeedback("Event updated successfully.", "success");
      }
    } else {
      // Create a new event with a unique ID
      const newEvent = {
        id: "evt-" + Date.now(),
        ...eventData
      };
      events.unshift(newEvent);
      saveEvents();
      refreshUI();
      resetFormMode();
      showFormFeedback("Event created successfully.", "success");
    }
  }

  function startEditEvent(id) {
    const target = events.find((evt) => evt.id === id);
    if (!target) return;

    editingEventId = target.id;
    nameInput.value = target.name;
    typeInput.value = target.type;
    dateInput.value = target.date;
    venueInput.value = target.venue || "";
    guestsInput.value = target.guests || "";
    budgetInput.value = target.budget;
    descriptionInput.value = target.description || "";

    formHeading.textContent = "Edit Event";
    submitBtn.textContent = "Update Event";
    cancelEditBtn.hidden = false;

    clearValidationErrors();
    hideFormFeedback();

    // Bring form into view on smaller screens and focus the name field
    eventForm.scrollIntoView({ behavior: "smooth", block: "start" });
    nameInput.focus();
  }

  function openDeleteModal(id) {
    const target = events.find((evt) => evt.id === id);
    if (!target) return;

    pendingDeleteId = id;
    modalMessage.textContent = `Are you sure you want to delete "${target.name}"? This action cannot be undone.`;
    deleteModal.hidden = false;
    confirmDeleteBtn.focus();
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    deleteModal.hidden = true;
  }

  function confirmDeleteEvent() {
    if (!pendingDeleteId) return;

    events = events.filter((evt) => evt.id !== pendingDeleteId);

    // If the user deleted the event currently loaded in the edit form, reset form
    if (editingEventId === pendingDeleteId) {
      resetFormMode();
    }

    saveEvents();
    refreshUI();
    closeDeleteModal();
    showFormFeedback("Event deleted.", "success");
  }

  /* ------------------------------------------------------------------------
     6. EVENT LISTENERS & INITIALIZATION
     ------------------------------------------------------------------------ */

  // Mobile navigation toggle
  navToggle.addEventListener("click", () => {
    const isOpen = primaryNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Form submit & cancel edit
  eventForm.addEventListener("submit", handleFormSubmit);
  cancelEditBtn.addEventListener("click", () => {
    resetFormMode();
    hideFormFeedback();
  });

  // Live search & filter
  searchInput.addEventListener("input", renderEvents);
  filterTypeSelect.addEventListener("change", renderEvents);

  // Event delegation for Edit and Delete buttons inside cards
  eventsGrid.addEventListener("click", (e) => {
    const btn = e.target.closest("button[data-action]");
    if (!btn) return;

    const action = btn.dataset.action;
    const id = btn.dataset.id;

    if (action === "edit") {
      startEditEvent(id);
    } else if (action === "delete") {
      openDeleteModal(id);
    }
  });

  // Modal actions
  cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  confirmDeleteBtn.addEventListener("click", confirmDeleteEvent);
  deleteModal.addEventListener("click", (e) => {
    if (e.target === deleteModal) {
      closeDeleteModal();
    }
  });

  // Close modal with Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !deleteModal.hidden) {
      closeDeleteModal();
    }
  });

  // Initialize application on page load
  loadEvents();
  refreshUI();
})();
