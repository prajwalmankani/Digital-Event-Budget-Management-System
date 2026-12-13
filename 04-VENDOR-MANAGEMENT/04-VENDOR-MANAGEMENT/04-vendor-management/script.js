/**
 * Digital Event Budget Management System - Module 04: Vendor Management
 * Pure Vanilla JavaScript (no external libraries or frameworks).
 * Data is persisted in browser localStorage under key "debs_vendors".
 */

(function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. CONSTANTS & INITIAL SAMPLE DATA
  // ---------------------------------------------------------------------------
  const STORAGE_KEY = "debs_vendors";

  // Pre-loaded realistic Indian vendors used when localStorage has no saved data
  const DEFAULT_VENDORS = [
    {
      id: "v-101",
      name: "Sri Lakshmi Convention Hall",
      category: "Venue",
      contactPerson: "Suresh Gowda",
      phone: "9845012345",
      email: "bookings@lakshmihall.in",
      quotedAmount: 125000,
      rating: 5,
      notes: "Bengaluru - AC main hall for 600 guests with valet parking"
    },
    {
      id: "v-102",
      name: "Annapoorna Royal Caterers",
      category: "Catering",
      contactPerson: "Rajesh Kulkarni",
      phone: "9880123456",
      email: "orders@annapoornacaterers.in",
      quotedAmount: 68000,
      rating: 5,
      notes: "Mysuru - South & North Indian veg buffet for 300 plates"
    },
    {
      id: "v-103",
      name: "Kaveri Floral & Mandap Decor",
      category: "Decoration",
      contactPerson: "Meenakshi Shetty",
      phone: "9740234567",
      email: "hello@kaveridecor.in",
      quotedAmount: 42000,
      rating: 4,
      notes: "Mangaluru - Fresh marigold stage backdrop and entrance lighting"
    },
    {
      id: "v-104",
      name: "Drishti Lens Studio",
      category: "Photography",
      contactPerson: "Aditya Deshmukh",
      phone: "9822345678",
      email: "studio@drishtilens.in",
      quotedAmount: 35000,
      rating: 4,
      notes: "Pune - Candid photography team + 4K highlight video"
    },
    {
      id: "v-105",
      name: "Rhythm Beats DJ & Sound",
      category: "Entertainment",
      contactPerson: "Karthik Reddy",
      phone: "9949456789",
      email: "dj@rhythmbeats.in",
      quotedAmount: 22000,
      rating: 5,
      notes: "Hyderabad - Dual JBL sound system, LED truss, and event MC"
    }
  ];

  // Application state
  let vendors = [];
  let sortDirection = "none"; // "none" | "asc" | "desc"
  let pendingDeleteId = null;

  // ---------------------------------------------------------------------------
  // 2. DOM ELEMENT REFERENCES
  // ---------------------------------------------------------------------------
  const navToggle = document.getElementById("navToggle");
  const navMenu = document.getElementById("navMenu");

  const vendorForm = document.getElementById("vendorForm");
  const formStatus = document.getElementById("formStatus");

  const vendorNameInput = document.getElementById("vendorName");
  const serviceCategoryInput = document.getElementById("serviceCategory");
  const contactPersonInput = document.getElementById("contactPerson");
  const vendorPhoneInput = document.getElementById("vendorPhone");
  const vendorEmailInput = document.getElementById("vendorEmail");
  const quotedAmountInput = document.getElementById("quotedAmount");
  const vendorRatingInput = document.getElementById("vendorRating");
  const vendorNotesInput = document.getElementById("vendorNotes");

  const searchVendorInput = document.getElementById("searchVendor");
  const filterCategorySelect = document.getElementById("filterCategory");
  const sortPriceBtn = document.getElementById("sortPriceBtn");
  const sortDirectionLabel = document.getElementById("sortDirectionLabel");

  const vendorListEl = document.getElementById("vendorList");
  const emptyVendorState = document.getElementById("emptyVendorState");
  const filteredCountEl = document.getElementById("filteredCount");

  const totalVendorsCountEl = document.getElementById("totalVendorsCount");
  const averageQuotedAmountEl = document.getElementById("averageQuotedAmount");

  const compareCategorySelect = document.getElementById("compareCategorySelect");
  const comparisonTableWrapper = document.getElementById("comparisonTableWrapper");
  const comparisonTableBody = document.getElementById("comparisonTableBody");
  const comparisonEmptyState = document.getElementById("comparisonEmptyState");

  const deleteModal = document.getElementById("deleteModal");
  const deleteModalText = document.getElementById("deleteModalText");
  const cancelDeleteBtn = document.getElementById("cancelDeleteBtn");
  const confirmDeleteBtn = document.getElementById("confirmDeleteBtn");

  // ---------------------------------------------------------------------------
  // 3. LOCALSTORAGE HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Loads vendors from localStorage.
   * If no key exists yet, seeds localStorage with the 5 default Indian vendors.
   */
  function loadVendors() {
    const rawData = localStorage.getItem(STORAGE_KEY);

    if (rawData === null) {
      vendors = [...DEFAULT_VENDORS];
      saveVendors();
      return;
    }

    try {
      const parsed = JSON.parse(rawData);
      if (Array.isArray(parsed)) {
        vendors = parsed;
      } else {
        vendors = [...DEFAULT_VENDORS];
        saveVendors();
      }
    } catch (error) {
      // Fallback to defaults if stored JSON is corrupted
      vendors = [...DEFAULT_VENDORS];
      saveVendors();
    }
  }

  /**
   * Saves the current vendors array to localStorage as a JSON string.
   */
  function saveVendors() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(vendors));
  }

  // ---------------------------------------------------------------------------
  // 4. FORMATTING & UTILITY HELPERS
  // ---------------------------------------------------------------------------

  /**
   * Formats a number using Indian numbering system (e.g., ₹1,25,000).
   */
  function formatCurrencyINR(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN", {
      maximumFractionDigits: 0
    });
  }

  /**
   * Generates filled and empty star characters for a 1–5 rating.
   */
  function renderStars(rating) {
    const safeRating = Math.max(1, Math.min(5, Number(rating) || 1));
    return "★".repeat(safeRating) + "☆".repeat(5 - safeRating);
  }

  /**
   * Escapes HTML special characters to prevent XSS when inserting user text.
   */
  function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Computes the lowest quoted price for each service category across ALL vendors.
   * Returns an object map: { "Venue": 125000, "Catering": 68000, ... }
   */
  function getLowestPriceByCategory() {
    const minMap = {};
    vendors.forEach((vendor) => {
      const cat = vendor.category;
      const price = Number(vendor.quotedAmount);
      if (minMap[cat] === undefined || price < minMap[cat]) {
        minMap[cat] = price;
      }
    });
    return minMap;
  }

  // ---------------------------------------------------------------------------
  // 5. FORM VALIDATION (INLINE MESSAGES, NO alert())
  // ---------------------------------------------------------------------------

  /**
   * Displays or clears an inline error message for a specific input field.
   */
  function setFieldError(inputEl, errorElId, message) {
    const errorEl = document.getElementById(errorElId);
    if (message) {
      inputEl.classList.add("input-error");
      errorEl.textContent = message;
    } else {
      inputEl.classList.remove("input-error");
      errorEl.textContent = "";
    }
  }

  /**
   * Displays a temporary inline status banner inside the form card.
   */
  function showFormStatus(message, type) {
    formStatus.textContent = message;
    formStatus.className = "status-banner " + type;
    formStatus.hidden = false;

    setTimeout(() => {
      formStatus.hidden = true;
    }, 3500);
  }

  /**
   * Validates all Add Vendor form inputs and returns true if valid.
   */
  function validateVendorForm() {
    let isValid = true;

    const name = vendorNameInput.value.trim();
    const category = serviceCategoryInput.value.trim();
    const contact = contactPersonInput.value.trim();
    const phone = vendorPhoneInput.value.trim();
    const email = vendorEmailInput.value.trim();
    const amountRaw = quotedAmountInput.value.trim();
    const rating = vendorRatingInput.value.trim();

    // Vendor Name
    if (!name) {
      setFieldError(vendorNameInput, "vendorNameError", "Vendor name is required.");
      isValid = false;
    } else {
      setFieldError(vendorNameInput, "vendorNameError", "");
    }

    // Service Category
    if (!category) {
      setFieldError(serviceCategoryInput, "serviceCategoryError", "Please select a category.");
      isValid = false;
    } else {
      setFieldError(serviceCategoryInput, "serviceCategoryError", "");
    }

    // Contact Person
    if (!contact) {
      setFieldError(contactPersonInput, "contactPersonError", "Contact person name is required.");
      isValid = false;
    } else {
      setFieldError(contactPersonInput, "contactPersonError", "");
    }

    // Phone: must be exactly 10 digits
    const phoneRegex = /^\d{10}$/;
    if (!phone) {
      setFieldError(vendorPhoneInput, "vendorPhoneError", "Phone number is required.");
      isValid = false;
    } else if (!phoneRegex.test(phone)) {
      setFieldError(vendorPhoneInput, "vendorPhoneError", "Phone must be exactly 10 digits.");
      isValid = false;
    } else {
      setFieldError(vendorPhoneInput, "vendorPhoneError", "");
    }

    // Email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      setFieldError(vendorEmailInput, "vendorEmailError", "Email address is required.");
      isValid = false;
    } else if (!emailRegex.test(email)) {
      setFieldError(vendorEmailInput, "vendorEmailError", "Enter a valid email address.");
      isValid = false;
    } else {
      setFieldError(vendorEmailInput, "vendorEmailError", "");
    }

    // Quoted Amount: positive number
    const amount = Number(amountRaw);
    if (!amountRaw) {
      setFieldError(quotedAmountInput, "quotedAmountError", "Quoted amount is required.");
      isValid = false;
    } else if (Number.isNaN(amount) || amount <= 0) {
      setFieldError(quotedAmountInput, "quotedAmountError", "Enter an amount greater than 0.");
      isValid = false;
    } else {
      setFieldError(quotedAmountInput, "quotedAmountError", "");
    }

    // Rating: 1 to 5
    if (!rating) {
      setFieldError(vendorRatingInput, "vendorRatingError", "Please select a star rating.");
      isValid = false;
    } else {
      setFieldError(vendorRatingInput, "vendorRatingError", "");
    }

    return isValid;
  }

  // ---------------------------------------------------------------------------
  // 6. RENDERING FUNCTIONS
  // ---------------------------------------------------------------------------

  /**
   * Updates the top Summary Strip (Total Vendors & Average Quoted Amount).
   */
  function renderSummaryStrip() {
    const total = vendors.length;
    totalVendorsCountEl.textContent = String(total);

    if (total === 0) {
      averageQuotedAmountEl.textContent = "₹0";
      return;
    }

    const sum = vendors.reduce((acc, v) => acc + Number(v.quotedAmount), 0);
    const average = Math.round(sum / total);
    averageQuotedAmountEl.textContent = formatCurrencyINR(average);
  }

  /**
   * Filters and sorts vendors based on UI controls, then renders vendor cards.
   */
  function renderVendorList() {
    const searchTerm = searchVendorInput.value.trim().toLowerCase();
    const selectedCategory = filterCategorySelect.value;
    const minByCategory = getLowestPriceByCategory();

    // 1. Filter by name and category
    let filtered = vendors.filter((vendor) => {
      const matchesName = vendor.name.toLowerCase().includes(searchTerm);
      const matchesCategory =
        selectedCategory === "All" || vendor.category === selectedCategory;
      return matchesName && matchesCategory;
    });

    // 2. Sort by price if active
    if (sortDirection === "asc") {
      filtered = [...filtered].sort((a, b) => a.quotedAmount - b.quotedAmount);
    } else if (sortDirection === "desc") {
      filtered = [...filtered].sort((a, b) => b.quotedAmount - a.quotedAmount);
    }

    // Update result count text
    const countLabel = filtered.length === 1 ? "vendor" : "vendors";
    filteredCountEl.textContent = `Showing ${filtered.length} ${countLabel}`;

    // Show empty state if no matches
    if (filtered.length === 0) {
      vendorListEl.innerHTML = "";
      emptyVendorState.hidden = false;
      return;
    }

    emptyVendorState.hidden = true;

    // 3. Build vendor cards HTML
    vendorListEl.innerHTML = filtered
      .map((vendor) => {
        const isBestPrice =
          Number(vendor.quotedAmount) === minByCategory[vendor.category];

        const bestPriceBadge = isBestPrice
          ? `<span class="best-price-badge" title="Lowest quote in ${escapeHtml(vendor.category)}">Best Price</span>`
          : "";

        const notesHtml = vendor.notes
          ? `<p class="vendor-notes">${escapeHtml(vendor.notes)}</p>`
          : "";

        return `
          <article class="vendor-card">
            <div class="vendor-card-top">
              <div class="badges-row">
                <span class="category-badge">${escapeHtml(vendor.category)}</span>
                ${bestPriceBadge}
              </div>

              <h3 class="vendor-name">${escapeHtml(vendor.name)}</h3>

              <div class="star-rating" aria-label="Rated ${vendor.rating} out of 5 stars">
                <span>${renderStars(vendor.rating)}</span>
                <span class="rating-number">(${vendor.rating}/5)</span>
              </div>

              <ul class="vendor-details">
                <li>
                  <span class="detail-label">Contact</span>
                  <span class="detail-value">${escapeHtml(vendor.contactPerson)}</span>
                </li>
                <li>
                  <span class="detail-label">Phone</span>
                  <span class="detail-value">${escapeHtml(vendor.phone)}</span>
                </li>
                <li>
                  <span class="detail-label">Email</span>
                  <span class="detail-value">${escapeHtml(vendor.email)}</span>
                </li>
              </ul>

              ${notesHtml}
            </div>

            <div class="vendor-card-footer">
              <div class="quote-box">
                <span class="quote-label">Quoted Amount</span>
                <span class="quote-amount">${formatCurrencyINR(vendor.quotedAmount)}</span>
              </div>

              <button
                type="button"
                class="btn btn-danger-outline delete-vendor-btn"
                data-id="${escapeHtml(vendor.id)}"
              >
                Delete
              </button>
            </div>
          </article>
        `;
      })
      .join("");
  }

  /**
   * Renders the Category Price Comparison table sorted from cheapest to costliest.
   */
  function renderPriceComparison() {
    const selectedCategory = compareCategorySelect.value;

    const categoryVendors = vendors
      .filter((v) => v.category === selectedCategory)
      .sort((a, b) => a.quotedAmount - b.quotedAmount);

    if (categoryVendors.length === 0) {
      comparisonTableWrapper.hidden = true;
      comparisonEmptyState.hidden = false;
      comparisonTableBody.innerHTML = "";
      return;
    }

    comparisonTableWrapper.hidden = false;
    comparisonEmptyState.hidden = true;

    const lowestPrice = Number(categoryVendors[0].quotedAmount);

    comparisonTableBody.innerHTML = categoryVendors
      .map((vendor, index) => {
        const diff = Number(vendor.quotedAmount) - lowestPrice;
        const isCheapest = diff === 0;

        const diffText = isCheapest
          ? "Lowest Quote"
          : `+${formatCurrencyINR(diff)}`;

        const cheapestTag = isCheapest
          ? `<span class="cheapest-tag">Best Price</span>`
          : "";

        return `
          <tr class="${isCheapest ? "cheapest-row" : ""}">
            <td>#${index + 1}</td>
            <td>
              <strong>${escapeHtml(vendor.name)}</strong>
              ${cheapestTag}
            </td>
            <td>${escapeHtml(vendor.contactPerson)}</td>
            <td>${escapeHtml(vendor.phone)}</td>
            <td>
              <span class="star-rating">${renderStars(vendor.rating)}</span>
            </td>
            <td><strong>${formatCurrencyINR(vendor.quotedAmount)}</strong></td>
            <td>${diffText}</td>
          </tr>
        `;
      })
      .join("");
  }

  /**
   * Master UI refresh called whenever data or filters change.
   */
  function renderAll() {
    renderSummaryStrip();
    renderVendorList();
    renderPriceComparison();
  }

  // ---------------------------------------------------------------------------
  // 7. DELETE CONFIRMATION MODAL HANDLERS
  // ---------------------------------------------------------------------------

  function openDeleteModal(vendorId) {
    const targetVendor = vendors.find((v) => v.id === vendorId);
    if (!targetVendor) return;

    pendingDeleteId = vendorId;
    deleteModalText.textContent = `Are you sure you want to delete "${targetVendor.name}"? This action cannot be undone.`;
    deleteModal.hidden = false;
    confirmDeleteBtn.focus();
  }

  function closeDeleteModal() {
    pendingDeleteId = null;
    deleteModal.hidden = true;
  }

  function confirmDeleteVendor() {
    if (!pendingDeleteId) return;

    vendors = vendors.filter((v) => v.id !== pendingDeleteId);
    saveVendors();
    closeDeleteModal();
    renderAll();
  }

  // ---------------------------------------------------------------------------
  // 8. EVENT LISTENERS
  // ---------------------------------------------------------------------------

  // Mobile navigation toggle
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  // Add Vendor Form submission
  vendorForm.addEventListener("submit", (event) => {
    event.preventDefault();

    if (!validateVendorForm()) {
      showFormStatus("Please fix the highlighted errors before submitting.", "error");
      return;
    }

    const newVendor = {
      id: "v-" + Date.now(),
      name: vendorNameInput.value.trim(),
      category: serviceCategoryInput.value.trim(),
      contactPerson: contactPersonInput.value.trim(),
      phone: vendorPhoneInput.value.trim(),
      email: vendorEmailInput.value.trim(),
      quotedAmount: Number(quotedAmountInput.value.trim()),
      rating: Number(vendorRatingInput.value.trim()),
      notes: vendorNotesInput.value.trim()
    };

    vendors.unshift(newVendor);
    saveVendors();

    // Sync comparison dropdown to the newly added vendor's category for quick review
    compareCategorySelect.value = newVendor.category;

    vendorForm.reset();
    showFormStatus(`"${newVendor.name}" added successfully!`, "success");
    renderAll();
  });

  // Clear inline error as the user edits a field
  const validatedInputs = [
    { el: vendorNameInput, errId: "vendorNameError" },
    { el: serviceCategoryInput, errId: "serviceCategoryError" },
    { el: contactPersonInput, errId: "contactPersonError" },
    { el: vendorPhoneInput, errId: "vendorPhoneError" },
    { el: vendorEmailInput, errId: "vendorEmailError" },
    { el: quotedAmountInput, errId: "quotedAmountError" },
    { el: vendorRatingInput, errId: "vendorRatingError" }
  ];

  validatedInputs.forEach(({ el, errId }) => {
    el.addEventListener("input", () => setFieldError(el, errId, ""));
    el.addEventListener("change", () => setFieldError(el, errId, ""));
  });

  // Search & Category Filter
  searchVendorInput.addEventListener("input", renderVendorList);
  filterCategorySelect.addEventListener("change", renderVendorList);

  // Sort by Price toggle (Low to High <-> High to Low)
  sortPriceBtn.addEventListener("click", () => {
    if (sortDirection === "none" || sortDirection === "desc") {
      sortDirection = "asc";
      sortDirectionLabel.textContent = "Low to High";
      sortPriceBtn.setAttribute("aria-pressed", "true");
    } else {
      sortDirection = "desc";
      sortDirectionLabel.textContent = "High to Low";
      sortPriceBtn.setAttribute("aria-pressed", "true");
    }
    renderVendorList();
  });

  // Event delegation for Delete buttons on vendor cards
  vendorListEl.addEventListener("click", (event) => {
    const deleteBtn = event.target.closest(".delete-vendor-btn");
    if (deleteBtn) {
      const vendorId = deleteBtn.getAttribute("data-id");
      openDeleteModal(vendorId);
    }
  });

  // Comparison category dropdown change
  compareCategorySelect.addEventListener("change", renderPriceComparison);

  // Modal controls
  cancelDeleteBtn.addEventListener("click", closeDeleteModal);
  confirmDeleteBtn.addEventListener("click", confirmDeleteVendor);

  deleteModal.addEventListener("click", (event) => {
    if (event.target === deleteModal) {
      closeDeleteModal();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !deleteModal.hidden) {
      closeDeleteModal();
    }
  });

  // ---------------------------------------------------------------------------
  // 9. INITIALIZE APPLICATION ON PAGE LOAD
  // ---------------------------------------------------------------------------
  loadVendors();
  renderAll();
})();
