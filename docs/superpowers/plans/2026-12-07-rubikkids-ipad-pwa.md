# RubikKids iPad PWA Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Add installable iPad/iPhone PWA support with offline app-shell caching and clear Safari installation guidance.

**Architecture:** Keep the static HTML/CSS/JS architecture. Add a web app manifest, versioned service worker, local icons, and a small PWA controller in `app.js` that handles installation UI and network state.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Service Worker API, Web App Manifest, existing Node/Python tests.

**Spec:** `docs/superpowers/specs/2026-12-07-rubikkids-ipad-pwa-design.md`

## Global Constraints

- Keep app without build tool or backend.
- Cache internal files only.
- Camera still requires HTTPS or localhost.
- Do not change solver behavior or existing localStorage data.
- Special puzzle CDN remains online-dependent.

## Review Focus

- Safari iPad standalone launch shows correct icon, title, and theme.
- First visit on HTTP localhost does not fail when service workers are unavailable.
- Offline reload serves the shell and does not show a broken blank page.
- `beforeinstallprompt` is absent on iPad Safari but the install button still explains the correct steps.
- Service-worker cache version changes remove stale app-shell files.

### Task 1: Add PWA metadata and icons

**Files:**
- Create: `manifest.webmanifest`
- Create: `icons/rubikkids-192.png`
- Create: `icons/rubikkids-512.png`
- Modify: `index.html` head metadata and header install affordance
- Modify: `Rubik-Kids.html` metadata parity where practical

**Interfaces:**
- Produces manifest icons and `#installApp` / `#installHelp` UI hooks for `app.js`.

- [ ] Add manifest fields `name`, `short_name`, `start_url`, `scope`, `display: standalone`, `theme_color`, `background_color`, and icon entries.
- [ ] Add iOS-capable metadata and manifest link to `index.html`.
- [ ] Add a compact install button in the header and hidden accessible help panel.
- [ ] Generate PNG icons from the existing RubikKids mark at the required sizes.
- [ ] Verify manifest JSON parses and all icon paths exist.

### Task 2: Add service-worker app-shell caching

**Files:**
- Create: `sw.js`
- Modify: `index.html` script/bootstrap area

**Interfaces:**
- Produces a service worker registered at `/sw.js` and versioned cache `rubikkids-shell-v2`.

- [ ] Cache `./`, `./index.html`, `./app.js`, `./engine.js`, `./manifest.webmanifest`, and both icons during install.
- [ ] Use cache-first for same-origin GET requests and network fallback to cached `index.html` for navigation failures.
- [ ] Delete prior `rubikkids-shell-*` caches during activation.
- [ ] Skip registration safely when `navigator.serviceWorker` is unavailable or the page is opened from `file:`.

### Task 3: Add install and network-state behavior

**Files:**
- Modify: `app.js`
- Modify: `index.html` styles for install/help/status UI

**Interfaces:**
- `registerPwa()` registers the worker.
- `updatePwaUi()` controls install affordance and online state.
- `showInstallHelp()` explains iPad Safari steps.

- [ ] Track `beforeinstallprompt` without assuming it exists.
- [ ] On iPad/iPhone Safari, show concise steps using Share → Add to Home Screen.
- [ ] Hide install action when `display-mode: standalone` or `navigator.standalone` indicates the app is already installed.
- [ ] Add an online/offline badge that updates on `online` and `offline` events.
- [ ] Keep the help flow keyboard-accessible and touch-friendly.
- [ ] Add click handlers during the existing `bind()` bootstrap without changing solver state.

### Task 4: Document deployment and verify

**Files:**
- Modify: `README.md`
- Modify: `test_ui.py` if needed for stable selectors
- Test: `test.mjs`, `test_ui.py`, manifest/service-worker static checks

- [ ] Document HTTPS deployment and iPad installation steps.
- [ ] Document offline scope and CDN-dependent special puzzles.
- [ ] Run `node test.mjs`.
- [ ] Run `python test_ui.py`.
- [ ] Run static checks for manifest JSON, icon dimensions, service-worker cache list, and required head links.
- [ ] Manually verify standalone layout at iPad-sized viewport and a normal desktop browser.
