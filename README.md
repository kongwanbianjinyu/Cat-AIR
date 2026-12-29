# Learning Where and What to Restore for Composite Image Restoration

Project page for **CART** (Composite-Adaptive Routing and Task Conditioning), NeurIPS 2026.
This work was first released as *Cat-AIR: Content and Task-Aware All-in-One Image Restoration*.

- Project page: https://kongwanbianjinyu.github.io/Cat-AIR/
- Paper: https://arxiv.org/abs/2503.17915

## Editing the page

The site is plain HTML, CSS and JavaScript with no build step:

- `index.html` holds all content, including the result tables.
- `static/css/style.css` is the stylesheet.
- `static/js/main.js` drives the result tabs, the before/after comparison and the BibTeX copy button.
- `static/videos/` holds the narrated video.
- `static/images/` contains the paper figures; `static/images/compare/` has the per-method crops used by the comparison slider.

To preview locally, run `python3 -m http.server` in this folder and open http://localhost:8000.
