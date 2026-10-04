# Home revision

Completed 1 October 2026. Palette, font family and wordmark retained.

- Search first, with persistent recent queries and direct suggestion links.
- Saved procedure card includes department accent, bench, exact section and reading-position progress. Progress is explicitly not completion.
- Bench Mode action stays above mobile tabs. Pinned benches replace the slim invitation with a quick-open row above search.
- Departments begin within the initial 390 × 844 viewport. Desktop sidebar switches to bottom tabs below 768px.
- One UITH Ilorin / 2026 attribution remains in Me. Offline timestamp is the actual service-worker cache installation time on this device, not a cloud sync claim.
- Search placeholders use the existing accessible muted colour; disabled labels no longer fade through opacity.

Validation: production build and all 9 tests passed. Browser checks confirmed search entry, saved recent search, pinned/unpinned Home states, and offline cache timestamp. Rendered Home text contrast audit passed in light and dark mobile themes (62 text runs each, zero failures; 4.5:1 ordinary text and 3:1 large text). This is a Home text contrast check, not whole-app WCAG certification. The file named contrast-after-dark-1440.json was captured before the viewport change took effect and should be treated as another mobile audit, not desktop evidence.

Before/after screenshots: before-390.png, after-390.png, before-1440.png, after-1440.jpg. Earlier .png filenames contain browser JPEG captures. The saved section differs because normal navigation during verification updated the reading position.
