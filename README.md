# NEWPROJEINIST website

Bilingual (Arabic default, English) site for an Istanbul property consultancy. Static HTML, CSS and JS with no build step.

- `index.html`, `assets/` (styles, app, WebGL hero `hero3d.js`, GSAP, ScrollTrigger, Lenis in `assets/vendor/`)
- `data/projects.json`: all 18 projects. Facts come from the previous site or, where `sourceType` is `developer`, from developer files, or `owner`, from the owner. Edit here to change prices or details. An optional `label` replaces the project name everywhere except the card and page headings.
- `assets/docs/`: Arabic and English brochures that can be downloaded from project pages. Rebuild them after changing a price or detail.
- Add `?lang=en` or `?lang=ar` before the `#` to share a page in one language, e.g. `/?lang=en#p-parkway-beylikduzu`.
- Assets are cached for a year, so raise the `?v=` on `app.js` in `index.html` when you change it.
- `assets/img/`: project images in three sizes (`-480`, `-960`, full). Sources are listed in `IMAGE_SOURCES.tsv`.
- `netlify/functions/inquiry.mjs`: the lead form endpoint at `/api/inquiry`.

## Deploy on Netlify
Import this repository in Netlify. No build command is needed and the publish directory is `.`, both set in `netlify.toml`.

To get lead emails, set these environment variables in Netlify: `RESEND_API_KEY`, `TEAM_EMAIL`, `FROM_EMAIL`. Without them the form still shows success and the lead is logged, but no email is sent. WhatsApp links work either way.

## Test
`npm test` runs the form endpoint tests.

## Still to confirm with the owner
Brand spelling, email address, the claims (11 years, 150+ clients, 23 projects), conflicting data for Bizim Evler 12, Marina Residence and Mostar İş, and the licence for the Istanbul stock photos.

## Privacy policy

The Arabic and English policy is the `#privacy` view in `index.html`; the footer and the form consent text link to it. It describes what the site does today, so update both languages and the "last updated" date whenever you change the form fields, browser storage, email service, fonts or hosting, or add analytics or ad pixels.
