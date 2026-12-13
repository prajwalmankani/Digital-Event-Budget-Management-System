# Reports & Analytics Module — Digital Event Budget Management System

**Developer Name:** PRARTHANA N M  
**Roll No:** 4AL25CS110  

## What This Module Does

The **Reports & Analytics** module (`05-reports-and-analytics`) provides visual and tabular financial insights for the **Digital Event Budget Management System**:

- **Summary Cards:** Displays Total Budget, Total Expenses, Remaining Budget (formatted in Indian Rupees), and Budget Utilisation Percentage with a CSS-based circular progress indicator.
- **Interactive Charts (via Chart.js CDN):**
  1. **Budget vs Actual Spend** bar chart across 6 categories (Venue, Catering, Decoration, Entertainment, Photography, Miscellaneous).
  2. **Expense by Category** doughnut chart showing percentage/amount breakdown.
  3. **Monthly Expense Trend** line chart from January to June.
  - Includes automatic fallback text if Chart.js cannot be loaded.
- **Event-wise Report Table:** Lists events with Total Budget, Total Expenses, Remaining amount, Utilisation %, and color-coded Status badges (`Under Budget`, `Near Limit`, `Over Budget`).
- **Category-wise Insights:** Dynamically calculates the highest spending category, lowest spending category, and average spend per event from the data objects.
- **Print / Download Report:** Uses `window.print()` with a dedicated `@media print` stylesheet so only the report prints cleanly.
- **Data Persistence Support:** Reads saved expenses from `localStorage` (`debs_expenses`) if available, and falls back to built-in sample data otherwise.

## How to Run It

1. Open the `05-reports-and-analytics` folder.
2. Double-click `index.html` to open it in any modern web browser (Chrome, Edge, Firefox, or Safari), **or** serve the project root using a local static server (for example, VS Code Live Server).
3. Ensure an active internet connection so `Chart.js` can load from `https://cdn.jsdelivr.net/npm/chart.js` (if offline, fallback messages are shown in place of charts).
4. Click **Print / Download Report** to print or save the report as a PDF.
