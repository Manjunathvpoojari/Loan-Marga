# LoanMarga — Welfare Loan Verification System

LoanMarga is a modern, transparent, and efficient welfare loan management system built for state and national welfare agencies to verify assets, track disbursements, and detect double-pledging/fraud using AI.

## Project Structure

The project is built as a single-page application (SPA) prototype using pure Vanilla HTML, CSS, and JavaScript. No external build tool is required; it runs directly in any modern browser.

```
d:\Loan_marga\
├── index.html            — Premium landing page for the LoanMarga product
├── app.html              — Single Page Application shell for the dashboard & admin console
├── README.md             — Project documentation
├── css/
│   ├── shared.css        — Centralized design system variables (colors, shadows, spacing, resets)
│   ├── landing.css       — Custom styling and transitions for the landing page
│   └── app.css           — Detailed dashboard, sidebar, grids, tables, and modal styling
└── js/
    ├── data.js           — Mock database module containing regional stats, loans list, logs, notifications
    ├── landing.js        — Scroll reveals, parallax shapes, timeline, and statistical counters
    ├── app.js            — Hash-based SPA routing engine, toast alarms, dialogs, and settings modules
    ├── dashboard.js      — Chart.js setups, activity feeds, and statistics rendering
    ├── loans.js          — Search, filter, sorting, pagination, and file inspector
    └── verification.js   — Split pane verification queue, geolocation map overlays, and action widgets
```

## Features

### 1. Premium Product Landing Page (`index.html`)
* **Glassmorphic Navigation Bar:** Sticky design with blur backdrops and active scrolling indicators.
* **Animated Hero Banner:** Floating CSS parallax elements, pulse CTAs, and counting-up stats indicators.
* **Timeline Process Chart:** Staggered transitions demonstrating Apply → AI Scan → Audit Review → Disburse stages.
* **Live Dashboard Preview:** Functional CSS-only dashboard interface showing a live preview mock.
* **Interactive Tech Stack Cards & Team Section:** Showcases Team Kryzen's project details.

### 2. Administrator Web Application Console (`app.html`)
* **Single-Page Architecture:** Instant hashchange-based pagination (#dashboard, #loans, #apply, #verify, #reports, #settings).
* **Unified State Store (`js/data.js`):** Modular IIFE pattern simulating a database holding status configurations.
* **Responsive Collapsible Sidebar:** Shrinks into icon-only layout on tablets; turns overlay drawer on mobile viewports.
* **Interactive Charts (Chart.js):**
  * Line Chart: Monthly loan disbursements and applications.
  * Doughnut Chart: Distribution of loans per welfare scheme.
  * Bar Chart: Regional submission densities.
* **Filterable Loan Directory:** Sortable data table supporting query matching, paginated lists (8 records per page), and detailed side-drawers showing applicant dossiers.
* **Multi-Step Form Wizard:** 4-step wizard with real-time validation checks for submitting new applications.
* **Auditing Split Verification Desk:** Displays photos with geo-coordinates, AI validation graphs (face verification, Aadhaar OCR proofing), and warning flags. Includes Approve, Reject, and Re-verify actions.
* **Reports and Statistics Suite:** Custom date selector, metrics summary indicators, and mock PDF/CSV export alerts.
* **System Personalization Panel:** Active profile changes, light/dark style toggle, sound alerts, and threshold strictness options.
* **Responsive Design:** 100% responsive across desktop, tablet, and mobile screens.

## Quick Start Setup

1. Open `index.html` in any browser to experience the landing page.
2. Click **Launch App** or **Explore Dashboard** to run the fully functional system panel.
3. Toggle the Sun/Moon icon in the header to switch to **Dark Mode**.
