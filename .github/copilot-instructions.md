# Agent instructions

## Project purpose

This repository is a BSAD 281 student startup prototype published as a static
GitHub Pages site. Keep the experience suitable for a classroom demo and
preserve the student-prototype disclaimer in the footer.

## Technical constraints

- Use only plain HTML, CSS, and browser JavaScript.
- Do not add package managers, build tools, frameworks, external libraries,
  remote fonts, CDNs, servers, APIs, or dependencies.
- Keep the site runnable by opening `index.html` in the VS Code preview or on
  GitHub Pages. Do not require a terminal command or a server.
- Use fictional data only. Never add real personal information, credentials,
  API keys, passwords, tracking, network calls, real authentication, payments,
  or forms that submit data.
- If a feature would require a backend, implement a clearly labeled local
  prototype interaction or static mock and record the real-world requirement in
  `project-notes/PROJECT_LOG.md`.

## File responsibilities

- `index.html`: page structure, accessible labels, visible copy, and the
  student-prototype footer.
- `styles.css`: all presentation, responsive layout, focus states, and visual
  styling. Prefer the existing CSS variables and component patterns.
- `data.js`: fictional startup, gym, friend, listing, and other content data.
  Keep content data out of rendering logic where practical.
- `app.js`: browser interactions, rendering, navigation, and localStorage
  persistence. Keep DOM updates safe and use `textContent` for user/data text.
- `project-notes/PROJECT_LOG.md`: record meaningful prompts, decisions, bugs,
  fixes, and anything intentionally faked.
- `project-notes/BUSINESS_CASE.md`: keep business reasoning separate from the
  interface implementation.

## Existing patterns to preserve

- The app is an immediately invoked, strict-mode JavaScript module with no
  imports.
- `STARTUP`, `GYMS`, and `FRIENDS` in `data.js` are the current data sources.
  Use the configured startup name rather than duplicating a hard-coded brand
  name when changing shared branding.
- Preserve hash navigation (`#home`, `#friends`, `#about`), responsive behavior,
  keyboard focus visibility, semantic controls, and the existing localStorage
  fallback behavior.
- Keep interactions honest: prototype-only actions should show a toast or
  otherwise explain that the full-app feature is not implemented.

## Change and validation guidelines

- Make small, focused changes and avoid changing the layout when the request
  only concerns copy or data.
- Before editing, inspect the related HTML, CSS, data, and JavaScript together.
- After editing, open `index.html` in preview and exercise the affected path:
  navigation, buttons, selects, search, responsive layout, and refresh state as
  applicable.
- Check the browser console for errors and verify that the page still works
  without network access.
- Do not silently swallow new errors or introduce success-looking fallbacks.
- Update the relevant project notes when a change affects the prototype scope or
  a requested feature is intentionally simulated.
