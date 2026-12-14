# Cilla

A minimal black APK download page with an independent WebGL glass engine and interactive snowfall. No build or external runtime dependencies.

## Systems
- `src/glass/engine.js`: attach, detach, render, dispose multiple glass surfaces.
- `src/glass/surface.js`: scene capture, spring motion, input, context recovery, CSS fallback.
- `src/glass/gpu.js`: shader compilation, GPU texture uploads, uniforms and resource cleanup.
- `src/glass/shaders.js`: rounded optical surface, Snell refraction, Fresnel reflection, transmission, high-contrast highlights and a darkened core for text legibility.
- `src/snow/`: prerendered particle sprites, adaptive density, up to 6500 flakes, randomized page-load speed (0.65–1.85×), and cursor-driven wind.
- `src/input/`: cursor velocity, smoothing and illumination state.
- `src/release/`: latest published GitHub release lookup and APK selection.
- `styles/`: responsive glass styling and accessible fallback.

## Run
Serve the repository root over HTTP (for example, `python -m http.server 8000`). Open localhost:8000. GitHub Pages can publish main / root directly.

## Reuse
Import LiquidGlassEngine from src/glass/engine.js, create it with a scene canvas, then attach an element with data-liquid-glass and the provided CSS. Call render(deltaSeconds, reducedMotion) after drawing the scene. Options include ior, opticalDepth, padding and maxDpr. Call detach or dispose to release resources. The renderer samples its explicit canvas source, not arbitrary DOM content. It is a custom web optical implementation, not Apple's native compositor.

## Checks
Run `npm run check` and `npm test`. For visual verification, move the cursor, press the button, test reduced motion and disable WebGL to check fallback. A public release with an uploaded APK is required for a live download.

## Neon analytics and private owner dashboard

Deploy to Vercel (GitHub Pages alone cannot run the API). The database schema is in db/schema.sql. Configure DATABASE_URL and OWNER_ACCESS_KEY as server-only production environment variables. Use a cryptographically random owner key of at least 32 characters. Open /owner.html and enter the owner key. Never commit either secret. The dashboard displays page loads, download button presses, anonymous tab sessions, recent activity, and GitHub APK asset download counts across existing releases. These are not verified installations. Browser DNT and Global Privacy Control opt out; no names, IP addresses, fingerprints or persistent cross-site IDs are collected by this application. Events begin after deployment and are best-effort, not bot-proof. The owner key is held only in dashboard memory until lock/reload.
