# ngx-app-tour review (2026-12-19)

Repo state: last commit Feb 2019, Angular 7, npm `ngx-app-tour@1.2.0`, 18 stars, 0 open issues, no tests.
Checked by reading all library source, comparing with the published npm tarball, and driving the live demo
(https://hamdiwanis.github.io/ngx-app-tour). Not built locally: Angular 7 / TS 3.1 toolchain does not run on Node 24.

Legend: **[confirmed]** reproduced in the demo or proven from source/npm; **[code]** found by reading, not reproduced.

---

## 1. Bugs

| #   | Where                                                       | Problem                                                                                                                                                                                                                                                                                                             | Fix                                                                                                              |
| --- | ----------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- |
| B1  | `lib/conig.ts`                                              | **[confirmed]** File is empty in git since the first commit, but `popUpFadeTime` is imported by two files. Source in the repo does not compile; the npm build has `popUpFadeTime = 200`, so it was never committed.                                                                                                 | Add `export const popUpFadeTime = 200;` and rename the file to `config.ts`.                                      |
| B2  | `tour-step.component.ts` `onArrowRightKey`                  | **[confirmed]** ArrowRight skips a `nextOn: 'click'` step (demo step 3: "you have to click the target" is bypassed by the keyboard).                                                                                                                                                                                | Don't call `next()` from keys when `currentStep.nextOn` is set.                                                  |
| B3  | `tour-anchor.directive.ts` `nextOn`                         | **[code]** The `nextOn` listener is removed only when the event fires. Leave the step with Prev / End / Esc and the listener stays; a later click on that element calls `tourService.next()` from whatever state the tour is in (even OFF), and listeners stack up each time the step is revisited.                 | Keep the handler on the directive and remove it in `hideTourStep()` / `ngOnDestroy()`.                           |
| B4  | `tour-step.component.ts` `@HostListener('window:keydown…')` | **[code]** One `TourStepComponent` exists per anchor, so every key press runs N handlers (N = number of anchors). Because `goToStep` is async, all N see the same `currentStep` and each calls `next()`: one key press = N `goToStep` / `stepShow$` emissions. Works visually by accident, but events fire N times. | Move keyboard handling into the service (one listener, added on start, removed on end).                          |
| B5  | same                                                        | **[code]** Arrow keys and Esc are global: while typing in an `<input>` step (`allowInteractions` / `nextOn: 'keyup'`), ArrowLeft/Right move the tour instead of the caret.                                                                                                                                          | Ignore events whose target is an input, textarea, select or contenteditable.                                     |
| B6  | `tour-backdrop.service.ts`                                  | **[confirmed]** The spotlight is `position: fixed` and its rect is measured once. Resize the window (or scroll a page/container) and the hole stays where the target was, while the popover moves.                                                                                                                  | Recompute on `resize`/`scroll` (capture) and with a `ResizeObserver` on the target, via `requestAnimationFrame`. |
| B7  | `tour.service.ts` `next()/prev()`                           | **[code]** `this.currentStep.nextStep \|\| index + 1` treats `nextStep: 0` / `prevStep: 0` as unset, so you can't jump back to the first step by index.                                                                                                                                                             | Use `??` (or `!== undefined`).                                                                                   |
| B8  | `tour.service.ts` `toggle(true)`                            | **[code]** Pausing keeps `currentStep`, so `toggle(true)` always pauses and never resumes.                                                                                                                                                                                                                          | Branch on `status === PAUSED`, not on `currentStep`.                                                             |
| B9  | `tour.service.ts` `register()`                              | **[code]** Throws on duplicate anchor ids. With route reuse, `*ngFor`, or a component re-created before the old one is destroyed, the app crashes.                                                                                                                                                                  | Warn and replace, or keep a stack per id.                                                                        |
| B10 | `tour.service.ts`                                           | **[code]** `startAt` and every `setCurrentStep` add a router subscription; they only complete on the next navigation, so they pile up in apps that don't navigate during the tour.                                                                                                                                  | One `takeUntil(end$)` subscription made on start.                                                                |
| B11 | `tour-anchor.directive.ts` ripple                           | **[code]** Ripple writes `style.boxShadow` inline and resets it to `'none'`, wiping any box-shadow the host element had.                                                                                                                                                                                            | Save and restore the previous inline value, or use a class only.                                                 |
| B12 | `allowInteractions` CSS                                     | **[code]** `z-index: 1200` on the anchor has no effect unless the anchor is positioned, and the CDK overlay backdrop (z 1000) still covers it. Works in the demo only because the boxes are absolutely positioned.                                                                                                  | Set `position: relative` when not already positioned, or cut a pointer-events hole in the backdrop.              |
| B13 | `TourBackdropService`                                       | **[code]** Clicking anywhere outside the popover ends the whole tour (CDK backdrop → `hide()` → `closed$` → `end()`). Easy to lose a tour by accident.                                                                                                                                                              | Option `closeOnBackdropClick` (default false).                                                                   |
| B14 | `showTourStep`                                              | **[code]** Mutates the caller's step object (`prevBtnTitle` etc. defaults written into it).                                                                                                                                                                                                                         | Merge defaults in `initialize()` only.                                                                           |

## 2. Code quality and modernization

- **Angular 7 is 12 majors behind.** `entryComponents`, `ComponentFactoryResolver`, untyped `ModuleWithProviders`, `@angular/http` in the demo are all removed/deprecated. Realistically this is a rewrite on Angular 18+ rather than an upgrade: standalone `TourAnchorDirective`, `provideAppTour()`, `inject()`, signals for `currentStep` / `status`, `ViewContainerRef.createComponent(Type)`.
- **Vendored ng-zorro popover + ~1,500 lines of antd CSS** (`ng-zorro/**`). It ships global `.ant-popover*` classes that will clash with apps that use ng-zorro or antd themes, and most of the copied code (hover/focus triggers, `NzPopoverDirective`) is unused. Replace with a small component on `@angular/cdk/overlay` (or the native Popover API + CSS anchor positioning later).
- **`withinviewport` dependency** can go: `el.scrollIntoView({ block: 'center', behavior: 'smooth' })` or an `IntersectionObserver`.
- `TourAnchorDirective` injects `ComponentFactoryResolver` twice (`componentFactoryResolver` and `resolver`).
- `stepTemplate?` and `end$: Subject<any>` are untyped; type the template as `TemplateRef<{ $implicit: T; step: T }>` and use `Subject<void>`.
- `@angular/router` is a hard peer dependency; make routing optional (inject with `{ optional: true }`).
- `events$` duplicates every subject by hand; a single `Subject<TourEvent>` union type is simpler and typed.
- Root `package.json` is named `ngx-tour@0.0.1` and depends on the published `ngx-app-tour@1.2.0` while the demo is meant to use the local build (via `npm link` in `prestart`). Use a tsconfig `paths` mapping instead.
- Built demo is committed in `docs/`; deploy from CI (GitHub Pages action) instead.
- **No tests at all.** The service is pure logic and easy to cover (next/prev/hasNext/goto/pause/resume/toggle, missing anchors, route steps).
- tslint/codelyzer/protractor/karma are dead tools: move to ESLint (angular-eslint), Jest or Vitest, Playwright for the demo.
- No CI, no CHANGELOG beyond 1.2.0 (CHANGELOG.md is 3 lines), no `engines`/peer range updates.

## 3. UI / UX

- **Popover sits under/inside the dim layer and backdrop + ripple double-darken** (demo step 2 is near black). Pick one spotlight technique: a single full-screen SVG with a mask cut-out handles radius, padding, animation and multiple targets cleanly.
- **No step counter / progress** ("2 of 5" or dots). Users can't tell how long the tour is.
- **Prev/Next are bare chevron icons** with no labels; `prevBtnTitle` / `nextBtnTitle` are documented but ignored by the default template. Show text buttons, make Next the primary button, and turn "Next" into "Done" on the last step.
- **"End" is the same weight as navigation**; use a small close ✕ in the corner plus "Skip tour".
- **No spotlight padding** option; the hole hugs the element edge, which looks cramped.
- **Mobile**: popover can overflow narrow screens; a bottom-sheet layout under ~600px would read better.
- **Theming**: hard-coded colors and the antd font stack. Expose CSS custom properties (`--tour-bg`, `--tour-text`, `--tour-radius`, `--tour-accent`, `--tour-backdrop`) and honor `prefers-color-scheme` and `prefers-reduced-motion`.
- **Accessibility**: no `role="dialog"`, `aria-modal`, `aria-labelledby/-describedby`; icon buttons lack `aria-label`; focus isn't moved into the popover or restored afterwards; the inline SVG carries `id="Capa_1"`, duplicated once per anchor (invalid duplicate ids) plus 15 empty `<g>`.
- **RTL**: placements and arrow keys are not mirrored for `dir="rtl"` (relevant for Arabic apps).
- Demo copy: "Let the Great Tour Began" → "Begin"; README typos ("Enject", "certn", "walkthrow"), the "Add in every other module" block is duplicated, and README shows `tourService.stop()` which doesn't exist (it's `end()`).

## 4. New features (roughly by value)

1. **Angular 18+ standalone rewrite** with `provideAppTour(config)` and an `ng add ngx-app-tour` schematic that adds the styles.
2. **Selector-based steps**: `{ target: '#save-btn' }` as an alternative to `tourAnchor`, so third-party components and dynamic DOM can be highlighted without editing their templates; wait for the element with a `MutationObserver` and a configurable timeout (replaces the 20×100 ms polling).
3. **Lifecycle hooks**: `beforeShow` / `afterHide` (async, can open a menu, load data, or skip the step), `onNext` validation.
4. **Persistence**: remember completed/skipped tours per user (`storage: 'local' | custom`), `startIfNotSeen('onboarding')`, resume from last step after reload.
5. **Multiple named tours** registered at once (`tour.start('billing')`), and per-feature "what's new" tours keyed by app version.
6. **Progress and analytics**: built-in counter/dots; typed events (`stepShown`, `skipped(atStep)`, `completed`, `durationMs`) ready for GA/PostHog.
7. **Richer content**: `title`/`content` accept `TemplateRef` or HTML (sanitized), images/GIF/video slots, per-step CSS class.
8. **Spotlight options**: padding, multiple highlighted elements per step, no-target centered "modal" steps (intro/outro), smooth scroll inside scroll containers.
9. **Interaction modes**: `nextOn` extended with a predicate (`nextWhen: () => form.valid`) and `nextOn: 'change' | 'submit' | custom event`; auto-advance timer.
10. **Hotspots / beacons**: pulsing dots that open a single step on demand (non-blocking help), and an onboarding checklist widget built on the same steps.
11. **i18n**: labels from config or an injection token; full RTL support.

## 5. Suggested order

1. Fix B1 (repo doesn't compile) and tag the source as matching 1.2.0.
2. Decide: patch the Angular 7 line, or go straight to a v2 rewrite on current Angular. Given the vendored popover and removed APIs, **v2 rewrite is the cheaper path**; port the service logic with tests first.
3. In v2: single keyboard listener (B2, B4, B5), listener cleanup (B3, B10), live spotlight (B6), `??` fixes (B7, B8), tolerant `register` (B9), CSS-variable theme + a11y + step counter.
4. Then features 2–6, which are what differentiate it from the maintained alternative `ngx-ui-tour` (also a ngx-tour descendant); the animated morphing spotlight and `nextOn` are already this library's edge, so lean into those.
