# Budget and Expense Tracker (`03-budget-and-expenses`)

**Project:** Digital Event Budget Management System (Core Module)  
**Developer:** PRAJWAL MANKANI  
**Roll No:** 4AL25CS108  

---

## What This Module Does

The **Budget and Expense Tracker** is the core financial tracking module of the Digital Event Budget Management System. Built purely with **HTML5, CSS3, and Vanilla JavaScript**, it enables organizers to plan, monitor, and control event spending in real time without any external frameworks or backend server.

### Key Features

1. **Multi-Module Navigation Bar**
   - Connects seamlessly to Dashboard, Events, Budget & Expenses (active), Vendors, and Reports modules.
   - Includes a responsive mobile navigation menu.

2. **Event Budget Allocation & Utilization Monitor**
   - Switch between sample events (`Tech Fest 2026`, `Wedding Celebration`, and `College Workshop`).
   - Displays **Total Budget**, **Total Spent**, and **Remaining Budget** formatted in Indian currency style (e.g., `Rs 2,00,000`).
   - Color-coded overall utilization progress bar:
     - **Green:** Under 70%
     - **Yellow:** 70% – 90%
     - **Red:** Above 90%
   - Displays a prominent red **"Budget exceeded!"** warning banner whenever event expenses surpass the allocated budget.

3. **Category-Wise Budget Breakdown**
   - Tracks allocated vs. spent amounts across 6 categories: **Venue**, **Catering**, **Decoration**, **Entertainment**, **Photography**, and **Miscellaneous**, each with a dedicated horizontal progress bar.

4. **Add Expense Form with Inline Validation**
   - Captures Expense Title, Category, Amount (Rs), Date, Payment Mode (`Cash`, `UPI`, `Card`), and optional Notes.
   - Validates required fields and positive numeric amounts inline (no `alert()` popups).

5. **Interactive Expense Ledger & Category Filter**
   - Lists all expenses for the selected event with a **Total** footer row and per-row **Delete** actions.
   - Filter expenses dynamically by category dropdown.

6. **Persistent Browser Storage (`localStorage`)**
   - Automatically seeds realistic sample expenses on first visit and persists all additions/deletions under the `debs_expenses` key across page refreshes.

---

## How to Run It

1. Open the `03-budget-and-expenses` folder.
2. Double-click `index.html` to open it directly in any modern web browser (Chrome, Edge, Firefox, or Safari).
   - *Optional:* You can also serve the project root using VS Code **Live Server** or Python (`python -m http.server`) and open `http://localhost:8000/03-budget-and-expenses/index.html`.
3. Select an event from the dropdown, add or delete expenses, filter by category, and refresh the page to verify that all updates persist via `localStorage`.

---

## Files Included

- `index.html` — Semantic page structure, navigation bar, budget summary, category bars, expense form, and expense table.
- `style.css` — Responsive layout and styling using the Navy (`#0F2A44`), Teal (`#14B8A6`), and Light Gray-Blue (`#F4F7FB`) theme.
- `script.js` — State management, Indian currency formatting, inline validation, dynamic DOM rendering, and `localStorage` persistence.
- `README.md` — Module documentation and run instructions.
