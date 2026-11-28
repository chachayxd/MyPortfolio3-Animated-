# Joshua Babelonia — Personal Portfolio

A static HTML, CSS, and JavaScript portfolio with an animated welcome screen and a Netlify Functions community panel.

## Project structure

- public/index.html — portfolio page
- public/assets/css/styles.css — styles and responsive layout
- public/assets/js/script.js — interactions and animations
- public/assets/images — profile, project, and expression images
- public/assets/documents — resume and certificates
- netlify/functions/community.mjs — monthly visitor, presence, and heart API
- netlify.toml — Netlify publish and Functions configuration
- package.json — Netlify Blobs dependency

## Deploy

1. Connect this GitHub repository to your Netlify site (or keep its existing Git-based connection).
2. Deploy the main branch. The included netlify.toml sets the publish directory to public and the Functions directory to netlify/functions.
3. Netlify installs the dependency in package.json and deploys the community function with the site.
4. Open the published website and expand "Who's here" to set an optional display name and choose whether to share your cursor.

The community function uses Netlify Blobs site-wide storage. It does not require a database password or a manually configured API key when running inside a Netlify Function.

## Visitor and cursor behavior

- Monthly visitors are unique anonymous browser IDs counted once per Manila calendar month. The monthly records are stored under visits/YYYY-MM/ and remain available after a redeploy.
- A browser ID is stored in that visitor's local storage. Clearing site data or using a different browser/device creates a new anonymous ID, so the number represents unique browser profiles, not verified individual people.
- Current viewers are sessions that have sent a heartbeat within the last 15 seconds.
- Visitors receive a color from a fixed palette. Their optional nickname and normalized cursor position are shared while they are active; the page polls the function about every 2.5 seconds.
- No IP address, device fingerprint, or real-world identity is collected by this feature. Visitors can turn off cursor sharing in the community panel.
- Heart likes are stored per anonymous browser ID and counted across visitors.

The live viewer/cursor experience uses short polling rather than a persistent WebSocket connection. If the Netlify site is not deployed with Functions and Blobs enabled, the panel will show that community sync is unavailable; local static preview alone cannot provide shared counters.
