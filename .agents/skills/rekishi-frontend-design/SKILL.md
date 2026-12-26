---
name: rekishi-frontend-design
description: Enforce a consistent design system for frontend creation and edits, especially the high-school Japanese history site 歴史する (doinghistory/site). Use when building, redesigning, reviewing, or modifying any UI page, component, CSS, responsive layout, navigation, or interactive 3D catalogue. Read project design guidelines and tokens first, implement directly, render and inspect screenshots at multiple sizes, fix issues, and verify before delivery.
---

# Frontend design and visual verification

## Before making changes

- Locate the project root; read project instructions, DESIGN.md, and the token file before writing or editing frontend code. Inspect the actual current page, data sources and dependencies.
- For 歴史する, use Apple Human Interface Guidelines as the primary reference for usability, accessibility, hierarchy and adaptation. Follow DESIGN.md for the site's web implementation. Use one approved 4 CSS pixel spacing scale for every component, including dialogs. Never combine the different vendors' spacing scales. Preserve its Japanese typography, historic images, brand, black/white/gold identity, content and existing animations unless a change is explicitly requested.
- For another project, follow its existing design system; never transplant 歴史する's colors or branding. If no guide exists, select a coherent system appropriate to the users and stack, create a project DESIGN.md and central tokens, and explain project-specific adaptations.

## Implement

1. Use established tokens for gap, padding, margin, font sizes, radius, shadows, blur, control sizes and breakpoints. Avoid new direct dimension constants in styles or JS; use structural proportions only where appropriate. If a new value is essential, document its reason and add a shared token, not a local magic number.
2. Align shared edges, group related content with closer spacing, and distinguish headings, body and actions without filler or generic cards. Retain visual character and accessibility.
3. Treat readability and operability as higher priorities than composition. Aim for 44 × 44 CSS pixels for primary controls, 4.5:1 text contrast, clear focus rings, and non-color state indicators. Preserve reading order, motion preferences, and browser font scaling. Respect responsive content needs: make the primary interaction easy to find, use legible typography and touch areas, support keyboard input and reduced motion. For 歴史する, the header logo is left, navigation right, and existing hero compositions remain unchanged unless requested.
4. Make actual code changes rather than returning recommendations only.

## Verify and finish

- Run the project's static design checker. For 歴史する, use `python scripts/check-design.py` and `python scripts/test-design.py`. Register every new live page in the screenshot matrix. Fix all violations, rerender, and inspect the new screenshots. Never bypass checks through private tokens, fallback literals, inline styles or JS assignments.
- Serve and render actual pages with a browser. For 歴史する use `python scripts/visual-check.py --output visual-check`, covering 320, 360, 390, 768, 1024, 1366 widths and a short landscape viewport; add new pages to the test. Run `--large-text` to check 200% text, and use `--motion --quick` alongside the reduced-motion run for motion-related changes. Follow DESIGN.md for setup, offline tests and exceptions.
- Capture screenshots of the initial layout, content and interacted states. Actually open and inspect them: shared alignment, appropriate proximity/whitespace, visual hierarchy, readability, clipping/overlap and mobile fit. Test meaningful controls, focus, touch, keyboard, scrolling and links. Check console and local resource errors. Fix problems and repeat the render/check loop.
- Do not treat passing static tests or screenshots alone as visual proof. If browser rendering is blocked, attempt the available fallback and report what was not verified. Never claim a live update if only local rendering was checked.
- Report the actual edits, verification outcomes, remaining exceptions and any unverified live services.
