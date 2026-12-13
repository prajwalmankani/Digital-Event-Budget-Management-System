# Digital Event Budget Management System — Module 01: Authentication & Dashboard

**Developer Name:** PRAJWAL T  
**Roll No:** 4AL25CS106  

---

## What This Module Does

This module (`01-auth-and-dashboard`) implements the **Authentication** and **Dashboard** front-end interface for the **Digital Event Budget Management System** using pure HTML5, CSS3, and vanilla JavaScript.

### Key Features
- **Single-Page View Switching:** Toggles smoothly between **Login**, **Register**, and **Dashboard** views using JavaScript without page reloads.
- **Login View:**
  - Validates email and password inline (no `alert()` popups).
  - Supports the built-in demo account (`demo@event.com` / `demo123`) as well as any account created via the Register form.
  - Includes a **Create Account** link and a **Forgot Password?** inline helper link.
  - Saves the active user's name in `localStorage` under the key `debs_user`.
- **Register View:**
  - Collects Full Name, Email, Phone, Password, and Confirm Password.
  - Validates email format, phone number, minimum 6-character password length, and password confirmation match.
  - Saves the registered account details in `localStorage` under the key `debs_registered_user`, shows an inline success message, and switches to the Login view.
- **Dashboard View:**
  - **Responsive Sidebar Navigation:** Branded **EventBudget** logo, links to `Dashboard` (active), `Events` (`../02-event-management/index.html`), `Budget` (`../03-budget-and-expenses/index.html`), `Vendors` (`../04-vendor-management/index.html`), `Reports` (`../05-reports-and-analytics/index.html`), and `Logout` at the bottom. Collapses into a slide-in drawer on mobile devices.
  - **Topbar:** Displays the page title (`Dashboard`), logged-in user's name and initials, and a `Logout` button.
  - **Welcome Banner & Stat Cards:** Displays `Welcome, <user name>` along with 4 summary cards (`Total Events: 12`, `Total Budget: Rs 5,00,000`, `Total Expenses: Rs 3,20,000`, `Remaining Budget: Rs 1,80,000`).
  - **Budget vs Expenses Bar Chart:** Pure CSS `div`-based 6-month bar chart comparing Budget and Expenses.
  - **Recent Events Table:** Displays 4 sample college events with Event Name, Date, Budget, and Status badges.
- **Logout:** Removes `debs_user` from `localStorage` and returns to the Login view.

---

## Files Included

- `index.html` — Structure for Login, Register, and Dashboard views
- `style.css` — Responsive styling, color theme (`#0F2A44` navy, `#14B8A6` teal, `#F4F7FB` background), CSS bar chart, and mobile sidebar
- `script.js` — Form validation, `localStorage` session handling, view toggling, and mobile menu controls
- `README.md` — Project module documentation

---

## How to Run

1. Open the `01-auth-and-dashboard` folder.
2. Double-click **`index.html`** (or right-click and choose **Open with** your preferred web browser such as Chrome, Edge, or Firefox).
3. Sign in using the demo account:
   - **Email:** `demo@event.com`
   - **Password:** `demo123`
   Or click **Create Account** to register a new user and log in with those credentials.
