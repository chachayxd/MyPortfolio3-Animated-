# Joshua Babelonia — Personal Portfolio

A responsive HTML/CSS/JavaScript portfolio featuring a dark navy and cyan design, animated intro, dropdown navigation, theme switch, heart reaction, scroll-driven horizontal work timeline, photo switch, and opt-in community pointers.

## Project layout
- public/index.html — portfolio structure
- public/assets/css/styles.css — theme, layout, responsive styling, and animation
- public/assets/js/script.js — content data and interactions
- public/assets/images/profile/ — profile and graduation portraits
- public/assets/images/projects/ — project artwork
- public/assets/images/expressions/ — expression images
- public/assets/documents/ — resume and certificate documents
- netlify/functions/community.mjs — monthly visitor, active presence, cursor, and heart endpoint
- netlify.toml — Netlify publish and Functions configuration

## Deploy
The Netlify build publishes the `public` directory and deploys the Function from `netlify/functions`. The function uses site-wide Netlify Blobs storage via `@netlify/blobs`.

## Visitor and cursor privacy
- Monthly visitors are unique anonymous browser IDs counted once per Manila calendar month.
- Clearing browser storage or using a different browser/device creates a new anonymous visitor ID.
- Current viewers are browsers that have sent a heartbeat within the last 15 seconds.
- Names are optional nicknames or generated Guest labels; cursors have a custom color picker and can be hidden by the visitor.
- No IP address, browser fingerprint, or real-world identity is collected by this feature.
- Heart reactions are stored as one like per anonymous browser profile.

## Resume content
Work experience, education, projects, skills, and the 15 certificate/training entries are transcribed from the December 2026 resume supplied for this update. The download link still points to the older resume PDF currently in the repository and should be replaced with the December 2026 PDF after uploading that file.


## Updated resume
The portfolio's "View Updated Resume" button opens `public/resume.html`, transcribed from the December 2026 resume upload. Use the page's Print / Save as PDF button to export a current PDF from the browser. The old October 2025 PDF is no longer linked from the hero button.


## Community Pixel Arena
- A shared 24 × 24 pixel canvas is placed below Contact and before the copyright footer.
- Visitors select a color, select a tile, and launch an animated arrow to place a pixel.
- The board is backed by a Netlify Function and Netlify Blobs, so pixels, contributor totals, and community comments are shared across visitors.
- Comments are limited to 120 characters. Anonymous visitor IDs are reused from the visitor widget; display names are optional.
- Pixel placements have a short server-side cooldown and comments have a longer cooldown to reduce spam.
- The side navigation keeps the email/contact link visible and adds Pixel Arena below it.
- Projects now appears before Certificates. The Download Resume button links directly to the supplied Google Drive share URL.


## Community Canvas update
- The public section is named Community Canvas and is displayed before the final Get In Touch section.
- A visitor can click a target tile or drag the launcher to aim the arrow before shooting.
- Board pixels, contributors, and comments are scoped to the current Manila calendar day and appear fresh after midnight in Asia/Manila.
- The canvas is intentionally compact to avoid dominating the portfolio layout.
- Updated profile and graduation portraits are served as optimized WebP images.
