# Agent guide for Cinema

- Read this guide and `README.md` before editing. Use the FRAME sample as the reference for Cinema Theatre, Film Paper, and the film-specific components.
- Preserve the common SkinKit class names for navigation, heroes, buttons, cards, testimonials, forms, galleries, alerts, stats, pricing, tabs, timelines, steps, FAQ, split layouts, authentication, dashboards, docs, and footers. Use `cinema-*` for sample-specific selectors and `--ci-*` for theme properties.
- Set a starting mode with `data-sk-mode` on `<html>`. The script uses `sk-mode-cinema` to persist the visitor’s choice. The page stays readable when storage or scripting is unavailable.
- Keep text contrast, visible focus, meaningful labels, and keyboard navigation in both palettes. Keep native FAQ details, tab-to-panel relationships, and the dialog close button. Restore focus to the invoking control when a dialog closes. Respect reduced motion and leave the showreel paused initially when reduced motion is requested.
- Keep artworks local as inline symbols or CSS. Preserve poster aspect ratios and confine the filmstrip’s horizontal overflow to its own keyboard-focusable region. Review small layouts from 320 px and larger.
- Lock the demo form to a local response. Keep field names, submission destinations, analytics, and personal-data storage out of the sample.
- Keep the package static and directly hostable with HTML, CSS, vanilla JavaScript, and SVG. Keep URLs relative and update the sample, README, and manifest together if package paths change.
