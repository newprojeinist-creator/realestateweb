# NEWPROJEINIST website

Bilingual (Arabic default, English) site for an Istanbul property consultancy. Static HTML, CSS and JS with no build step.

- `index.html`, `assets/` (styles, app, WebGL hero `hero3d.js`, GSAP, ScrollTrigger, Lenis in `assets/vendor/`)
- `data/projects.json`: all 16 projects. Every fact comes from the current site. Edit here to change prices or details.
- `assets/img/`: project images in three sizes (`-480`, `-960`, full). Sources are listed in `IMAGE_SOURCES.tsv`.
- `netlify/functions/inquiry.mjs`: the lead form endpoint at `/api/inquiry`.

## Deploy on Netlify
Import this repository in Netlify. No build command is needed and the publish directory is `.`, both set in `netlify.toml`.

To get lead emails, set these environment variables in Netlify: `RESEND_API_KEY`, `TEAM_EMAIL`, `FROM_EMAIL`. Without them the form still shows success and the lead is logged, but no email is sent. WhatsApp links work either way.

## Test
`npm test` runs the form endpoint tests.

## Still to confirm with the owner
Brand spelling, email address, the claims (11 years, 150+ clients, 23 projects), conflicting data for Bizim Evler 12, Marina Residence and Mostar İş, and the licence for the Istanbul stock photos.
