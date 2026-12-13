# Vendor Management Module (`04-vendor-management`)

**Project:** Digital Event Budget Management System  
**Developer Name:** PRAMOD RATHOD  
**Roll No:** 4AL25CS109  

---

## What This Module Does

The **Vendor Management** module helps event organizers register, organize, and compare service vendors within the Digital Event Budget Management System. It is built using pure **HTML, CSS, and Vanilla JavaScript** with no external frameworks or backend server.

### Key Features
- **Top Navigation Bar:** Connects to all modules (`Dashboard`, `Events`, `Budget`, `Vendors`, and `Reports`) with a responsive mobile menu.
- **Summary Strip:** Displays the **Total Vendors** count and **Average Quoted Amount** (in `₹`).
- **Add Vendor Form with Inline Validation:**
  - Captures Vendor Name, Service Category (`Venue`, `Catering`, `Decoration`, `Entertainment`, `Photography`, `Transport`, `Other`), Contact Person, 10-digit Phone, Email, Quoted Amount (Rs), Star Rating (1–5), and Notes.
  - Validates required fields, 10-digit phone numbers, email format, and positive quote amounts with inline error messages (no `alert()` dialogs).
- **Vendor Directory & "Best Price" Badge:**
  - Displays each vendor as a responsive card with category badge, amber/gold star rating, contact details, quoted amount, and Delete button with a confirmation modal.
  - Automatically highlights the lowest-quoted vendor in each category with a green **Best Price** badge.
- **Search, Filter & Sort:**
  - Real-time search by vendor name, filter by service category, and a **Sort by Price** toggle (`Low to High` / `High to Low`).
- **Category Price Comparison Table:**
  - Lists all vendors in a selected category sorted from cheapest to costliest, highlighting the lowest quote and showing the price difference (`+₹...`) for other vendors.
- **Persistent Storage (`localStorage`):**
  - Saves all vendor records in `localStorage` under the key `"debs_vendors"` as a JSON array.
  - Pre-loads 5 sample Indian vendors on first visit if `localStorage` is empty.

---

## How to Run It

1. Open the `04-vendor-management` folder.
2. Double-click `index.html` to open it directly in any modern web browser (Chrome, Edge, Firefox, Safari), **or** serve it with a local static server such as VS Code Live Server.
3. Add, search, filter, sort, compare, or delete vendors—your changes are automatically saved in the browser's `localStorage`.
