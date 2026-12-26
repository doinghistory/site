# Instructions for frontend work in 歴史する

Before creating or changing any frontend page, read `DESIGN.md` and `design-tokens.css` and follow the site's design system. Preserve existing data sources, resource links, branding, hero designs and interactions unless explicitly asked to change them.

- Use the approved design tokens; never introduce arbitrary local spacing, typography, rounding, component sizes or breakpoints. Document and centralize necessary exceptions.
- Run `python scripts/check-design.py` after every frontend edit. Fix violations.
- Render the actual pages with `python scripts/visual-check.py`, including new pages, at the prescribed desktop, tablet, and mobile sizes; use normal and reduced motion when relevant.
- Open and visually inspect screenshots for alignment, spacing, hierarchy, clipping, mobile layout and interaction. Fix and rerun before delivery. Do not equate a passed automated check with visual approval.
- Do not claim online data or live deployment is verified if only an offline or local test was possible. Report unverified items.
- Keep archived prototypes out of live navigation unless the user specifically asks to restore them; then migrate them to the design rules.
