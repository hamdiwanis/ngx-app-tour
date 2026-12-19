# Changelog

## 2.0.0

Rewritten for current Angular. See [Upgrading from 1.x](https://hamdiwanis.github.io/ngx-app-tour/project/migration) to upgrade.

### New

- Zero dependencies: own positioning, spotlight and scrolling (drops `@angular/cdk`, the vendored ng-zorro popover and `withinviewport`).
- Animated SVG spotlight that morphs between steps and follows its target through scrolling, resizing and layout shifts. Padding, radius or circle, pulse ring.
- Popover that flips and shifts to stay on screen; bottom sheet on small screens.
- Default popover with title, close button, progress bar and “2 of 5”, Skip / Back / Next / Done.
- New documentation site (VitePress) with live examples, and a playground app.
- Motion: the popover glides between steps while its content cross-fades, the overlay fades out when the tour ends; all reduced under `prefers-reduced-motion`.
- Targets by `anchorId`, CSS selector, element or function; waits for lazy content; `missingTarget` fallback; centered steps.
- `canAdvance`, `nextOn` with several events, `duration` auto-advance with countdown bar.
- Async `beforeShow` (can skip a step), `onShow`, `onHide`; `route` steps.
- `define()` / `start(id)`, `startIfNotSeen()`, `isSeen()`, `reset()` with pluggable storage.
- Signals: `status`, `step`, `index`, `total`, `target`, `transitioning`. Typed `events$` with end reasons.
- App-wide `*tourStepTemplate`; `title`/`content` as templates or sanitized HTML.
- Theming with CSS variables, light / dark / auto.
- RTL mirroring and translatable labels.
- Accessibility: dialog semantics, focus management, keyboard support, reduced motion.
- Standalone, zoneless-ready, SSR-safe, strict types. 37 unit tests.

### Fixed (from 1.x)

- Source didn't compile (`conig.ts` was empty in git).
- Arrow keys skipped `nextOn` steps; one key press fired once per anchor.
- Arrow keys moved the tour while typing in a field.
- `nextOn` listeners leaked; router subscriptions piled up.
- Spotlight didn't follow the target on scroll/resize.
- `nextStep: 0` / `prevStep: 0` ignored; `toggle(true)` never resumed.
- Duplicate anchor ids threw; ripple wiped the host's own `box-shadow`.

## 1.2.0

- `allowInteractions` and `nextOn` step options.
