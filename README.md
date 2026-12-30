# Mohamad Sobhi · Research portfolio

[English](https://mohamadsobhi.github.io/) · [Français](https://mohamadsobhi.github.io/fr.html)

This repository serves the English and French versions of my research portfolio from the root of `main` via GitHub Pages. No build step or runtime dependencies are needed.

## Updating the site

- Update both `index.html` and `fr.html`. Use matching IDs for sections and navigation. Each project is an article in the projects section, with a summary and an expandable description.
- Artwork, fonts and the two public CVs are in `assets/`. The portrait follows my public GitHub avatar. Update the public PDFs separately from private application material.
- `style.css` contains the responsive layout. `site.js` draws the header, handles mobile navigation and drives the illustrative motion playground. It uses synthetic paths and reads no experimental data.
- The [multi-joint comparison](https://mohamadsobhi.github.io/#multijoint) shows 24 trials side by side, with the two motion sources deliberately unlabelled. It appears next to the CAVE walkthrough in the gallery. The PhD entry in Education and the gallery both link directly to the [interactive PhD defence slides](https://mohamadsobhi.github.io/defence/). The public deck under `defence/` loads images and videos as needed. Use `#s67` to link directly to the movement comparison. Use the arrow keys, the slide menu or a swipe to navigate. Keep private speaker notes and rehearsal materials out of the web edition.
- The two additional motion videos and their thumbnails load from the separate [CSID presentation](https://github.com/MohamadSobhi/csid-2027-presentation) on GitHub Pages. The research results under `research/multijoint/` are separate from the homepage.
- The Allison and DM Sans font subsets are served locally. See the accompanying SIL Open Font License files.

## Preview

Run `python3 -m http.server 8000` from the repository root and visit http://localhost:8000/. Check both languages, the project descriptions, the videos, the motion demo and the mobile menu before publishing.
