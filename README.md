# Sora & Clay — Architectural Interior & Spatial Design (Task 1: Frontend)

A mobile-first responsive web application for **Sora & Clay**, an architectural interior and spatial design studio, built with semantic **HTML5**, **CSS3**, and **Vanilla JavaScript** with zero CSS or JavaScript frameworks.

> **Backend & Full-Stack Version (Task 2):** The Node.js, Express, MongoDB, and Mongoose backend integrated with this frontend lives in [Task-2_GotikaSantoshReddy](https://github.com/santoshreddyg06/Task-2_GotikaSantoshReddy).

## Highlights

- **Design Palette:** Mocha Mousse (`#A47864`), Ethereal Blue (`#B7DCEB`), Moonlit Grey (`#F2F0EA`), and balanced warm neutrals
- **Typography:** `Montserrat` (headings) and `Open Sans` (body), weights `400`, `600`, and `700`, scaled fluidly with CSS `clamp()`
- **Responsive Layout:** Mobile-first CSS Grid & Flexbox across mobile (`320px–767px`), tablet (`768px–1023px`), and desktop (`1024px+`), plus CSS `@container` queries for featured portfolio cards
- **Interactive Features:**
  - Sticky header with accessible mobile menu drawer and `IntersectionObserver` active-section highlighting
  - Portfolio category filters (`All`, `Residential`, `Hospitality`, `Workspace`) with live status announcements
  - Native `<dialog>` case-study modal with keyboard `Escape` handling and focus restoration
  - Interactive materiality tab switcher (`Mocha Clay & Oak`, `Ethereal Ceramic`, `Moonlit Limewash`)
  - Live Space & Timeline Estimator that pre-populates the consultation inquiry form
  - Client-side form validation with accessible error messages and submission summary

## Project Structure

- `index.html` — Semantic HTML5 document structure
- `styles/main.css` — Mobile-first responsive CSS3, Grid, Flexbox, and Container Queries
- `scripts/app.js` — Vanilla JavaScript interactions and form validation
- `assets/images/` — Architectural interior and material photography assets
- `package.json` — Development tooling (`live-server`, `prettier`)

## Running Locally

```bash
npm install
npm run dev
```

This starts a local development server on `http://localhost:3000` with live reload.

To check or apply code formatting:

```bash
npm run format:check
npm run format
```
