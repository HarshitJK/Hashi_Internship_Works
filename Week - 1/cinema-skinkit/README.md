# Cinema

Cinema is a self-contained, responsive SkinKit theme for independent filmmakers, cinematographers, and production studios. The sample follows FRAME, a fictional studio. Its films, artwork, festival credit, and statistics were created for this demonstration.

## Install at your website root

1. Copy `css/`, `js/`, and `assets/` to your project, or start with `sample.html`.
2. Add `<link rel="stylesheet" href="css/cinema.css">` in the document head. The package uses relative URLs so it also works in a subdirectory.
3. Add `<script src="js/cinema.js"></script>` before the stylesheet to restore a previous appearance before the first paint. The script waits for the document to parse before adding interactions.
4. Keep the shared class names if you switch stylesheets. Change the companion script along with the stylesheet.

## File structure

```text
cinema-skinkit/
├── sample.html
├── README.md
├── AGENT.md
├── manifest.json
├── css/cinema.css
├── js/cinema.js
├── assets/favicon.svg
└── assets/brand-mark.svg
```

## Light and dark appearance

Cinema Theatre is the default dark mode. To start with the Film Paper palette, set `data-sk-mode="light"` on `<html>`. The button with `data-sk-mode-toggle` uses `sk-mode-cinema` to remember a visitor’s choice. A valid saved choice takes precedence over the initial attribute.

## Customize the theme

Use the `--ci-*` palette, typography, and sizing properties at the top of the stylesheet. The inline SVG symbols in the sample define the original film artwork. Each film card, gallery frame, and showreel frame references its corresponding symbol. The showreel sequences the illustrated filmstrip frames with play, pause, and step controls.

Core navigation, film information, the filmstrip, and the FAQ work before JavaScript initializes. The project form runs entirely in the browser and clears its fields on success. The form data stays out of local storage and network requests.

## Shared component classes

- Navigation, heroes, and buttons use `.nav`, `.brand`, `.nav-links`, `.nav-hamburger`, `.hero-title`, and `.btn`.
- Content and media use `.card-grid`, `.card`, `.testimonial`, `.listing`, `.gallery`, and `.split`.
- Interface components use `.field`, `.input`, `.select`, `.alert`, `.badge`, `.stats-grid`, and `.pricing-grid`.
- Structured sections use `.tabs`, `.tab-panel`, `.timeline`, `.steps-grid`, and `.faq`.
- Site layouts use `.auth-card`, `.dashboard-layout`, `.docs-layout`, `.code-block`, and `.footer`.

## Preview locally

Run this command from the directory containing `sample.html`.

```bash
python -m http.server 8000
```

Open `http://localhost:8000/sample.html`. Deployment requires a static web server. Read [AGENT.md](AGENT.md) before extending the package.
