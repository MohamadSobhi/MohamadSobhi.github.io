# Mohamad Sobhi · Research portfolio

[English](https://mohamadsobhi.github.io/) · [Français](https://mohamadsobhi.github.io/fr.html)

This repository serves the English and French versions of my research portfolio from the root of `main` via GitHub Pages. No build step or runtime dependencies are needed.

## Updating the site

- Update both `index.html` and `fr.html`. Use matching IDs for sections and navigation. Each project is an article in the projects section, with a summary and an expandable description.
- Artwork, fonts and the two public CVs are in `assets/`. The portrait follows my public GitHub avatar. Update the public PDFs separately from private application material.
- `style.css` contains the responsive layout. `site.js` draws the header, handles mobile navigation and drives the illustrative motion playground. It uses synthetic paths and reads no experimental data.
- The videos and slide thumbnails load from the separate [CSID presentation](https://github.com/MohamadSobhi/csid-2027-presentation) on GitHub Pages. The research results under `research/multijoint/` are separate from the homepage.
- The Allison and DM Sans font subsets are served locally. See the accompanying SIL Open Font License files.

## Preview

Run `python3 -m http.server 8000` from the repository root and visit http://localhost:8000/. Check both languages, the project descriptions, the videos, the motion demo and the mobile menu before publishing.
