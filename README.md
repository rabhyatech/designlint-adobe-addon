# DesignLint

**Design Quality Checker for Adobe Express**

DesignLint acts like ESLint for design. It automatically identifies common design problems before creators publish content — helping you ship polished, accessible, and professional designs.

![DesignLint](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **Image Upload** — Drag-and-drop or browse to upload PNG, JPG, WebP, or GIF designs
- **Design Type Selector** — Social Media Post, Marketing Banner, Presentation, UI Mockup, Instagram Story
- **Intelligent Design Analysis** — Client-side canvas pixel analysis (contrast, layout, hierarchy, resolution)
- **Automated Design Audit** — Upload → Select type → Run audit workflow
- **Overall Design Health Score** — 0–100 score with quality status (Excellent, Good, Needs Improvement, Poor)
- **Category Scores** — Accessibility, Alignment, Spacing, Hierarchy, and Readability
- **Issue Detection** — Detects contrast, alignment, hierarchy, spacing, accessibility, overflow, format, and resolution issues
- **Actionable Recommendations** — Prioritized suggestions to improve design quality
- **Visual Dashboard** — Score ring, image preview, severity breakdown, and category progress bars
- **Adobe-Inspired UI** — Modern dark theme with responsive layout

## Workflow

1. **Upload Design** — Drop or browse for your exported Adobe Express design
2. **Select Design Type** — Choose the format you're publishing for
3. **Run Design Audit** — DesignLint analyzes pixels, layout, and composition heuristics
4. Review the dashboard, detected issues, and recommendations
5. Replace your design or change type and re-run to see updated results

## Issue Types Detected

| Issue | Description |
|-------|-------------|
| Small Text | Body text below readable thresholds |
| Low Contrast | Contrast ratio below WCAG standards |
| Alignment Problems | Misaligned design elements |
| Poor Hierarchy | Unclear content prioritization |
| Inconsistent Spacing | Uneven gaps between elements |
| Accessibility Risks | WCAG compliance concerns |
| Content Overflow | Elements clipping outside containers |

## Tech Stack

- **React 18** — UI framework
- **Vite 6** — Build tool and dev server
- **JavaScript** — No TypeScript, fully client-side
- **CSS** — Custom Adobe-inspired dark theme

No backend, APIs, or authentication required.

## Getting Started

### Prerequisites

- Node.js 18 or later
- npm 9 or later

### Installation

```bash
npm install
```

### Development

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build

```bash
npm run build
```

Preview the production build:

```bash
npm run preview
```

## Usage

1. Upload your design image in the **Design Audit** panel
2. Select the appropriate **Design Type** for your content
3. Click **Run Design Audit**
4. Review the **Design Health Dashboard**, detected issues, and recommendations
5. Replace the image or change design type and re-run to see updated results

## Design Types

| Type | Recommended Format |
|------|-------------------|
| Social Media Post | 1080×1080 (1:1) |
| Marketing Banner | 1200×400+ wide format |
| Presentation | 1920×1080 (16:9) |
| UI Mockup | 375×667+ flexible |
| Instagram Story | 1080×1920 (9:16) |

## Project Structure

```
DesignLint/
├── public/
│   └── favicon.svg
├── src/
│   ├── components/
│   │   ├── Header.jsx
│   │   ├── InputPanel.jsx
│   │   ├── Dashboard.jsx
│   │   ├── IssueList.jsx
│   │   ├── Recommendations.jsx
│   │   └── BestFor.jsx
│   ├── engine/
│   │   ├── auditEngine.js
│   │   └── imageAnalyzer.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── package.json
├── vite.config.js
└── README.md
```

## Deployment

The project builds to static files in the `dist/` folder. Deploy to any static hosting service:

- **Vercel** — `vercel deploy`
- **Netlify** — Drag and drop the `dist/` folder
- **GitHub Pages** — Set base path in `vite.config.js` if needed

```bash
npm run build
# Deploy the dist/ directory
```

## License

MIT

---

Built as an MVP for Adobe Express design quality checking. Like ESLint, but for design.
