/* ==========================================================================
   Digital Event Budget Management System (Module 01: Auth & Dashboard)
   JavaScript Logic: Pure Vanilla JS (No frameworks, no alert())
   ========================================================================== */

// --- LocalStorage Keys & Demo Account Configuration ---
const STORAGE_USER_KEY = "debs_user";
const STORAGE_REGISTERED_KEY = "debs_registered_user";

const DEMO_ACCOUNT = {
  fullName: "Demo User",
  email: "demo@event.com",
  password: "demo123"
};

// --- DOM Element References ---
// Main Sections & Views
const authSection = document.getElementById("auth-section");
const loginView = document.getElementById("login-view");
const registerView = document.getElementById("register-view");
const dashboardView = document.getElementById("dashboard-view");

// Login Form Elements
const loginForm = document.getElementById("login-form");
const loginEmailInput = document.getElementById("login-email");
const loginPasswordInput = document.getElementById("login-password");
const loginMessageBox = document.getElementById("login-message");
const loginEmailError = document.getElementById("login-email-error");
const loginPasswordError = document.getElementById("login-password-error");

// Register Form Elements
const registerForm = document.getElementById("register-form");
const regNameInput = document.getElementById("reg-name");
const regEmailInput = document.getElementById("reg-email");
const regPhoneInput = document.getElementById("reg-phone");
const regPasswordInput = document.getElementById("reg-password");
const regConfirmInput = document.getElementById("reg-confirm-password");
const registerMessageBox = document.getElementById("register-message");
const regNameError = document.getElementById("reg-name-error");
const regEmailError = document.getElementById("reg-email-error");
const regPhoneError = document.getElementById("reg-phone-error");
const regPasswordError = document.getElementById("reg-password-error");
const regConfirmError = document.getElementById("reg-confirm-password-error");

// Auth Navigation Links & Helpers
const showRegisterLink = document.getElementById("show-register-link");
const showLoginLink = document.getElementById("show-login-link");
const forgotPasswordLink = document.getElementById("forgot-password-link");
const fillDemoBtn = document.getElementById("fill-demo-btn");
const passwordToggleButtons = document.querySelectorAll(".toggle-password-btn");

// Dashboard & Sidebar Elements
const topbarUserName = document.getElementById("topbar-user-name");
const welcomeUserName = document.getElementById("welcome-user-name");
const userAvatarInitials = document.getElementById("user-avatar-initials");
const sidebar = document.getElementById("sidebar");
const sidebarBackdrop = document.getElementById("sidebar-backdrop");
const menuToggleBtn = document.getElementById("menu-toggle-btn");
const sidebarCloseBtn = document.getElementById("sidebar-close-btn");
const sidebarLogoutBtn = document.getElementById("sidebar-logout-btn");
const topbarLogoutBtn = document.getElementById("topbar-logout-btn");

/* ==========================================================================
   HELPER FUNCTIONS (Alerts, Errors, Validation, Initials)
   ========================================================================== */

/**
 * Displays an inline alert message inside the given alert container.
 * @param {HTMLElement} box - The alert div (#login-message or #register-message)
 * @param {string} message - Text to show
 * @param {"error"|"success"|"info"} type - Styling type
 */
function showAlert(box, message, type) {
  box.textContent = message;
  box.className = "form-alert " + type;
}

/**
 * Hides an inline alert box and clears its text.
 * @param {HTMLElement} box
 */
function hideAlert(box) {
  box.textContent = "";
  box.className = "form-alert hidden";
}

/**
 * Shows a field-level validation error and highlights the input.
 * @param {HTMLInputElement} inputEl
 * @param {HTMLElement} errorEl
 * @param {string} message
 */
function setFieldError(inputEl, errorEl, message) {
  inputEl.classList.add("input-invalid");
  errorEl.textContent = message;
}

/**
 * Clears a field-level validation error.
 * @param {HTMLInputElement} inputEl
 * @param {HTMLElement} errorEl
 */
function clearFieldError(inputEl, errorEl) {
  inputEl.classList.remove("input-invalid");
  errorEl.textContent = "";
}

/**
 * Clears all error states on the Login form.
 */
function clearLoginErrors() {
  clearFieldError(loginEmailInput, loginEmailError);
  clearFieldError(loginPasswordInput, loginPasswordError);
  hideAlert(loginMessageBox);
}

/**
 * Clears all error states on the Register form.
 */
function clearRegisterErrors() {
  clearFieldError(regNameInput, regNameError);
  clearFieldError(regEmailInput, regEmailError);
  clearFieldError(regPhoneInput, regPhoneError);
  clearFieldError(regPasswordInput, regPasswordError);
  clearFieldError(regConfirmInput, regConfirmError);
  hideAlert(registerMessageBox);
}

/**
 * Validates standard email format using a simple regular expression.
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

/**
 * Validates phone number (digits only, 10 to 15 digits allowed).
 * @param {string} phone
 * @returns {boolean}
 */
function isValidPhone(phone) {
  const cleanedPhone = phone.replace(/[\s\-()+]/g, "");
  return /^\d{10,15}$/.test(cleanedPhone);
}

/**
 * Generates up to 2 uppercase initials from a user's full name for the avatar badge.
 * @param {string} name
 * @returns {string}
 */
function getUserInitials(name) {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0 || !parts[0]) return "U";
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/* ==========================================================================
   VIEW TOGGLING (LOGIN <-> REGISTER <-> DASHBOARD)
   ========================================================================== */

/**
 * Switches the interface to show the Login view.
 * @param {string} [successMessage] - Optional success message to display on Login
 */
function showLoginView(successMessage) {
  dashboardView.classList.add("hidden");
  authSection.classList.remove("hidden");
  registerView.classList.add("hidden");
  loginView.classList.remove("hidden");

  clearLoginErrors();
  if (successMessage) {
    showAlert(loginMessageBox, successMessage, "success");
  }
}

/**
 * Switches the interface to show the Register view.
 */
function showRegisterView() {
  dashboardView.classList.add("hidden");
  authSection.classList.remove("hidden");
  loginView.classList.add("hidden");
  registerView.classList.remove("hidden");

  clearRegisterErrors();
}

/**
 * Switches the interface to show the Dashboard view for the logged-in user.
 * @param {string} userName
 */
function showDashboardView(userName) {
  authSection.classList.add("hidden");
  dashboardView.classList.remove("hidden");

  // Display user name in topbar, welcome banner, and avatar initials
  topbarUserName.textContent = userName;
  welcomeUserName.textContent = userName;
  userAvatarInitials.textContent = getUserInitials(userName);

  // Ensure mobile sidebar starts closed
  closeMobileSidebar();
}

/* ==========================================================================
   AUTHENTICATION HANDLERS (LOGIN, REGISTER, FORGOT PASSWORD, LOGOUT)
   ========================================================================== */

/**
 * Reads the registered user object from localStorage (if one exists).
 * @returns {Object|null}
 */
function getRegisteredUser() {
  const rawData = localStorage.getItem(STORAGE_REGISTERED_KEY);
  if (!rawData) return null;
  try {
    return JSON.parse(rawData);
  } catch (err) {
    return null;
  }
}

/**
 * Handles Login form submission.
 */
loginForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearLoginErrors();

  const email = loginEmailInput.value.trim();
  const password = loginPasswordInput.value;
  let isValid = true;

  // Step 1: Validate Email
  if (!email) {
    setFieldError(loginEmailInput, loginEmailError, "Please enter your email address.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError(loginEmailInput, loginEmailError, "Please enter a valid email address.");
    isValid = false;
  }

  // Step 2: Validate Password
  if (!password) {
    setFieldError(loginPasswordInput, loginPasswordError, "Please enter your password.");
    isValid = false;
  }

  if (!isValid) {
    showAlert(loginMessageBox, "Please fix the highlighted errors before logging in.", "error");
    return;
  }

  // Step 3: Check credentials against Demo Account and Registered User
  const registeredUser = getRegisteredUser();
  let matchedUserName = null;

  if (
    email.toLowerCase() === DEMO_ACCOUNT.email &&
    password === DEMO_ACCOUNT.password
  ) {
    matchedUserName = DEMO_ACCOUNT.fullName;
  } else if (
    registeredUser &&
    email.toLowerCase() === registeredUser.email.toLowerCase() &&
    password === registeredUser.password
  ) {
    matchedUserName = registeredUser.fullName;
  }

  // Step 4: Handle Login Success or Failure
  if (matchedUserName) {
    // Save active session user name to localStorage key "debs_user"
    localStorage.setItem(STORAGE_USER_KEY, matchedUserName);
    loginForm.reset();
    showDashboardView(matchedUserName);
  } else {
    showAlert(
      loginMessageBox,
      "Invalid email or password. Try demo@event.com / demo123 or create an account.",
      "error"
    );
  }
});

/**
 * Handles Register form submission.
 */
registerForm.addEventListener("submit", function (event) {
  event.preventDefault();
  clearRegisterErrors();

  const fullName = regNameInput.value.trim();
  const email = regEmailInput.value.trim();
  const phone = regPhoneInput.value.trim();
  const password = regPasswordInput.value;
  const confirmPassword = regConfirmInput.value;
  let isValid = true;

  // 1. Validate Full Name
  if (!fullName) {
    setFieldError(regNameInput, regNameError, "Full name is required.");
    isValid = false;
  } else if (fullName.length < 2) {
    setFieldError(regNameInput, regNameError, "Full name must be at least 2 characters.");
    isValid = false;
  }

  // 2. Validate Email format
  if (!email) {
    setFieldError(regEmailInput, regEmailError, "Email address is required.");
    isValid = false;
  } else if (!isValidEmail(email)) {
    setFieldError(regEmailInput, regEmailError, "Enter a valid email (e.g., name@college.edu).");
    isValid = false;
  }

  // 3. Validate Phone number
  if (!phone) {
    setFieldError(regPhoneInput, regPhoneError, "Phone number is required.");
    isValid = false;
  } else if (!isValidPhone(phone)) {
    setFieldError(regPhoneInput, regPhoneError, "Enter a valid 10-digit phone number.");
    isValid = false;
  }

  // 4. Validate Password minimum 6 characters
  if (!password) {
    setFieldError(regPasswordInput, regPasswordError, "Password is required.");
    isValid = false;
  } else if (password.length < 6) {
    setFieldError(regPasswordInput, regPasswordError, "Password must be at least 6 characters.");
    isValid = false;
  }

  // 5. Validate Password match
  if (!confirmPassword) {
    setFieldError(regConfirmInput, regConfirmError, "Please confirm your password.");
    isValid = false;
  } else if (password !== confirmPassword) {
    setFieldError(regConfirmInput, regConfirmError, "Passwords do not match.");
    isValid = false;
  }

  if (!isValid) {
    showAlert(registerMessageBox, "Please correct the errors below to complete registration.", "error");
    return;
  }

  // Save new user object in localStorage key "debs_registered_user"
  const newUser = {
    fullName: fullName,
    email: email,
    phone: phone,
    password: password
  };
  localStorage.setItem(STORAGE_REGISTERED_KEY, JSON.stringify(newUser));

  // Clear form, pre-fill email in login for convenience, and switch to Login with success message
  registerForm.reset();
  loginEmailInput.value = email;
  loginPasswordInput.value = "";
  showLoginView("Registration successful! Please sign in with your new account.");
});

/**
 * Handles "Forgot Password" dummy link without using alert().
 */
forgotPasswordLink.addEventListener("click", function (event) {
  event.preventDefault();
  clearLoginErrors();
  showAlert(
    loginMessageBox,
    "Password reset is disabled in demo mode. Please use demo@event.com / demo123 or create a new account.",
    "info"
  );
});

/**
 * Switches between Login and Register views.
 */
showRegisterLink.addEventListener("click", function (event) {
  event.preventDefault();
  showRegisterView();
});

showLoginLink.addEventListener("click", function (event) {
  event.preventDefault();
  showLoginView();
});

/**
 * Auto-fills demo credentials into the Login form for quick testing.
 */
fillDemoBtn.addEventListener("click", function () {
  showLoginView();
  loginEmailInput.value = DEMO_ACCOUNT.email;
  loginPasswordInput.value = DEMO_ACCOUNT.password;
  showAlert(loginMessageBox, "Demo credentials filled. Click 'Login to Dashboard' to continue.", "info");
});

/**
 * Toggles password visibility for password fields.
 */
passwordToggleButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const targetId = button.getAttribute("data-target");
    const targetInput = document.getElementById(targetId);
    if (!targetInput) return;

    if (targetInput.type === "password") {
      targetInput.type = "text";
      button.textContent = "Hide";
    } else {
      targetInput.type = "password";
      button.textContent = "Show";
    }
  });
});

/**
 * Clears session from localStorage and returns to Login view.
 */
function handleLogout() {
  localStorage.removeItem(STORAGE_USER_KEY);
  closeMobileSidebar();
  loginForm.reset();
  showLoginView("You have been logged out successfully.");
}

sidebarLogoutBtn.addEventListener("click", handleLogout);
topbarLogoutBtn.addEventListener("click", handleLogout);

/* ==========================================================================
   MOBILE SIDEBAR TOGGLE LOGIC
   ========================================================================== */

function openMobileSidebar() {
  sidebar.classList.add("open");
  sidebarBackdrop.classList.add("show");
}

function closeMobileSidebar() {
  sidebar.classList.remove("open");
  sidebarBackdrop.classList.remove("show");
}

menuToggleBtn.addEventListener("click", openMobileSidebar);
sidebarCloseBtn.addEventListener("click", closeMobileSidebar);
sidebarBackdrop.addEventListener("click", closeMobileSidebar);

// Allow closing mobile sidebar with the Escape key
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && sidebar.classList.contains("open")) {
    closeMobileSidebar();
  }
});

/* ==========================================================================
   INITIALIZATION ON PAGE LOAD
   Checks if a user is already logged in ("debs_user" in localStorage).
   ========================================================================== */
document.addEventListener("DOMContentLoaded", function () {
  const activeUser = localStorage.getItem(STORAGE_USER_KEY);
  if (activeUser && activeUser.trim() !== "") {
    showDashboardView(activeUser);
  } else {
    showLoginView();
  }
});
