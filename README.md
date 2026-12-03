# Promptwars
# CareerOS — From Career Confusion to Career Clarity

An AI-powered **Career Operating System** built to transform how students **discover**, **learn**, **upskill**, **showcase their work**, and **find opportunities**.

## Core Modules

1. **Clarity Hub (`hub`)**
   - Composite **Career Clarity Score (0–100)** combining North Star alignment, skill readiness, learning progress, proof-of-work artifacts, and active opportunity pipeline.
   - Live **4-Phase Adaptive Roadmap** and **Trait Alignment Radar** comparing your work style against your chosen North Star role.

2. **Discover (`discover`)**
   - **6-Dimension Career Clarity Diagnostic** (Analytical, Creative, Systems, People, Research, Shipping) plus major & interest keywords that recompute fit across **10 realistic student career tracks** in real time.
   - **Myth vs Reality** cards, day-in-the-life breakdowns, internship/new-grad compensation bands, and one-click **Set as North Star**.

3. **Learn (`learn`)**
   - Role-tailored micro-modules prioritized dynamically by your largest skill gaps.
   - Interactive **Knowledge Check Quizzes** that award XP and boost skill proficiency upon passing.

4. **Upskill (`upskill`)**
   - **Skill Proficiency Matrix** across 22 technical, AI/data, product/design, security, and communication skills with North Star target badges.
   - **Hands-On Practice Labs** with automated rubric evaluation and reference architectures.
   - **AI Mock Interview Studio** evaluating STAR structure (Situation, Action, Quantified Result) and domain keyword coverage.

5. **Showcase (`showcase`)**
   - **Proof-of-Work Studio** turning raw student builds into quantified XYZ resume bullets.
   - **Public Portfolio Preview**, **Print / Save PDF Resume**, and **JSON Export**.

6. **Opportunities (`opportunities`)**
   - Curated internships, fellowships, hackathons, research roles, and APM programs ranked live by `% Match` from your skills and published Showcase projects.
   - **Application Status Tracker** and **AI Tailored Outreach Drafter** referencing your actual portfolio projects.

7. **✦ Context-Aware AI Copilot (`Ctrl+K`)**
   - Works **100% offline out-of-the-box** via the built-in CareerOS Intelligence Engine (`ai-engine.js`).
   - Optionally supports a browser-stored **Google Gemini** or **OpenAI-compatible** API key in **Settings (⚙)** for live generative mentorship.

## Running CareerOS

CareerOS uses zero external build tools or runtime dependencies and works in any modern browser:

- **Instant Launch:** Double-click `index.html` (or open it directly in Chrome, Edge, Firefox, or Safari).
- **Local HTTP Server (optional):**
  ```bash
  python -m http.server 8080
  ```
  Then open `http://localhost:8080`.

## Project Structure

- `index.html` — OS shell, navigation dock, topbar, workspace container, Copilot drawer, and modal host.
- `styles.css` — Light/dark theme design system, responsive layout, and print-ready portfolio CSS.
- `data.js` — Knowledge graph (`SKILLS_CATALOG`, `CAREER_ROLES`, `LEARNING_MODULES`, `PRACTICE_LABS`, `INTERVIEW_BANK`, `OPPORTUNITIES`, and `PERSONAS`).
- `ai-engine.js` — Deterministic multi-factor matching, adaptive roadmap generator, XYZ bullet polisher, rubric & STAR evaluators, and hybrid Copilot.
- `components.js` — SVG visualizations (`renderClarityRing`, `renderTraitRadarSvg`), safe URL sanitizer, HTML escaping, and markdown renderer.
- `app.js` — State store (`localStorage`), interactive views, event delegation, persona switcher, and modal workflows.
