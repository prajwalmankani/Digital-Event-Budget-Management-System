# Digital Event Budget Management System — Event Management Module (`02-event-management`)

**Developer:** PRAJWAL ACHARYA  
**Roll No:** 4AL25CS107  

## What This Module Does

This is the **Event Management** module of the **Digital Event Budget Management System**. It allows users to create, view, search, filter, edit, and delete events while tracking overall event counts and allocated budgets.

### Key Features
- **Summary Strip:** Displays live counts for **Total Events**, **Total Budget (in Rs.)**, and **Upcoming Events** (events with future dates).
- **Create & Edit Events:** Responsive form with fields for Event Name, Event Type (`Wedding`, `Corporate`, `Birthday`, `Seminar`, `College Fest`, `Other`), Date, Venue/City, Expected Guests, Total Budget (Rs.), and Description.
- **Inline Validation:** Validates required fields (`Event Name`, `Date`, `Total Budget`) and ensures `Total Budget` and `Expected Guests` are positive numbers without using browser `alert()` popups.
- **Event Cards:** Displays each event with a color-coded type badge, nicely formatted date, venue, guest count, budget, and **Edit** / **Delete** actions.
- **Live Search & Filter:** Simultaneously filters events by name and event type as you type or select.
- **Delete Confirmation:** Uses an accessible confirmation modal before removing an event.
- **Persistent Storage:** Saves all events in the browser's `localStorage` under the key `"debs_events"` as a JSON array, and pre-loads 4 sample events on the first run.

## How to Run It

No build tools, frameworks, or backend server are required.

1. Open the `02-event-management` folder.
2. Double-click `index.html` to open it directly in any modern web browser (Chrome, Edge, Firefox, Safari).
3. *(Optional)* You can also serve the project root using a local static server (e.g., VS Code **Live Server** or `python3 -m http.server`) so the top navigation links between modules (`01-auth-and-dashboard`, `02-event-management`, `03-budget-and-expenses`, `04-vendor-management`, `05-reports-and-analytics`) work seamlessly.
