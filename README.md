# Marvin Lirio — Resume & Portfolio V3

**Phase 1.12 — Code stabilization** — release candidate, pending sanity testing.

Personal professional portfolio, separate from Keizoku Dev. This iteration retains the cream/charcoal/burgundy palette, shared navigation and footer while restoring selective V2 interaction and artwork. Nine independent, non-repeating compositions selected from the original V2 circuit artwork occupy asymmetric page margins and section transitions. The artwork is fixed in scale, follows its section when panels expand, and is faded for each theme. Sticky navigation is retained, with Home, Experience, Projects and Contact independently centered and the existing theme toggle right-aligned on all pages. Very narrow screens reserve the theme target at the right and give the navigation the remaining space. The header wordmark is removed; the home hero and footer retain the personal identity.

On screens up to 630px, the selected employer and its details form a continuous bordered accordion, without repeating the employer heading or dates. Desktop and no-JavaScript layouts remain unchanged.

## Structure

- `index.html`: personal snapshot, primary Career history link, secondary Explore projects link and horizontal career highlights.
- `experience.html`: background, chronological employer selector and integrated skills and tools.
- `projects.html`: professional tools and solutions first, followed by development work and the Beyond Work reel. Both project groups retain the expandable full-width feature.
- `css/global.css`: shared theme, page structure, navigation, footer and contact modal.
- `css/home.css`, `css/experience.css`, `css/projects.css`: page-specific layouts.
- `js/main.js`: theme preference, sticky-header measurement and native contact dialog.
- `js/experience.js`: expandable employer selector (one open employer at a time).
- `js/projects.js`: static project selection and original-order restoration; looping native-scroll carousel for Beyond Work. The reel pauses on hover, keyboard focus, explicit pause and reduced-motion preferences.
- `assets/projects/` and `assets/v3/`: original project assets, brand marks, themed illustrations, optimized for the web. `assets/v3/ambient/`: distinct, lightweight extracts of the supplied V2 circuit geometry.
- `CNAME`: marvinlirio.com.

No build system, external scripts, web fonts, tracking script or contact form. If JS is unavailable, all career and project details remain visible, the Beyond Work reel can be scrolled manually, system theme still works and Contact falls back to email.

## Preview and release

Overlay the archive on `v3-redesign` only. Start a preview:

```powershell
py -m http.server 8000
```

Visit http://localhost:8000/; hard-refresh after replacing files. Keep GitHub Pages publishing from production until desktop and mobile QA is complete. Overlay does not delete legacy V2 files or Git history. The release archive contains only active V3 files and referenced assets. Legacy root app.js, styles.css and unused artwork remain in the original backup; remove them from the V3 branch only after confirming the backup.

Check all three pages in light, dark and system modes, including mobile layout, repeat selection/deselection, Beyond Work arrows, pause and swipe, six expandable project cards (promotion, switching and order restoration), and the contact modal. Verify the sticky header does not obscure project controls or keyboard focus, and the circuit accents remain restrained at each viewport width. Confirm Horizonte's status and career metrics before production release. No private resume PDF or phone number is bundled.

## Stabilization review

All three pages: local references, ID uniqueness, ARIA ID references and external new-tab link protection checked. All three active scripts pass Node syntax checks. Stylesheets pass top-level CSS parsing. Cache versions are aligned. No intentional behavior or visual changes. Browser runtime, external destinations and final sanity testing remain unverified in this pass.
