# Portfolio content guide

Card artwork and effects: see [the replication guide](card-art.md) for flower generators, the accepted card back, treatment assignments and verification.

The portfolio page is authored in `src/pages/index.astro`. Device-screen copies live separately
in `public/generation-device/content.js`; update both places when the same project or role appears
in both views.

## Projects

Edit the `projects` array at the top of `src/pages/index.astro`. Copy an existing object and set
`number`, `name`, `stack`, `copy`, and `stats`. Keep results short and verifiable. Add the matching
device entry under `MOVES` in `public/generation-device/content.js`.

## Experience

Experience cards are inside `experience-section` in `src/pages/index.astro`. Copy the existing
`article.experience-card`, then change dates, organisation, role, and summary. Add its matching
device entry under `ENCOUNTERS` in `public/generation-device/content.js`.

Run `npm run build` after editing. Check every generation at desktop and mobile widths because each
device has a different screen aperture.

## Add a standalone engineering article

1. Check `src/pages/blog/` and the project case studies for the topic. Extend the existing route if it already answers the same reader question.
2. For a new article, create `src/pages/blog/<slug>.astro`. Use `EditorialShell` and follow `test-browser-image-uploads-stay-local.astro` for metadata, the byline and `BlogPosting` structured data. Keep its canonical URL on `https://shivammahajan.com` with a trailing slash.
3. Add a crawlable link under Practical guides in `src/pages/blog/index.astro`. Link from a related project or article when the link helps the reader. Astro generates the sitemap for these routes.
4. Run `npm run build`. Check the title, description, canonical and sitemap entry in `dist/`. Stage the intended changes because prebuild can regenerate data for unrelated pages.
5. Push or merge to `main` and check the exact commit in the Deploy workflow. Open the public URL before using Search Console URL Inspection.
