<p align="center">
  <img src="https://raw.githubusercontent.com/hamdiwanis/ngx-app-tour/master/logo.png" width="120" alt="ngx-app-tour logo" />
</p>

<h1 align="center">ngx-app-tour</h1>

<p align="center">
  Product tours, onboarding and feature walkthroughs for Angular.<br />
  Animated spotlight · smart positioning · interactive steps · signals · zero dependencies.
</p>

<p align="center">
  <a href="https://hamdiwanis.github.io/ngx-app-tour/"><strong>Live demo</strong></a> ·
  <a href="https://hamdiwanis.github.io/ngx-app-tour/docs"><strong>Docs</strong></a> ·
  <a href="#quick-start">Quick start</a> ·
  <a href="#api">API</a> ·
  <a href="https://github.com/hamdiwanis/ngx-app-tour/blob/master/docs/MIGRATION.md">Upgrading from 1.x</a>
</p>

---

## Why

- **Zero runtime dependencies.** No CDK, no UI kit, no CSS framework. Just Angular.
- **A spotlight that moves.** The highlight morphs from one target to the next and follows the target as the page scrolls, resizes or reflows.
- **Never off screen.** The popover flips and shifts to stay visible, and becomes a bottom sheet on phones.
- **Steps users _do_.** Wait for a click, a key press, a form becoming valid, or any DOM event.
- **Built for real apps.** Waits for lazy content, navigates between routes, runs async hooks, skips steps that don't apply.
- **Shows once.** Remembers completed or skipped tours (localStorage by default, swap in your backend).
- **Accessible.** `role="dialog"`, labelled content, focus moved in and restored after, full keyboard control, `prefers-reduced-motion`.
- **Every language.** Translatable labels, and placements, arrows and keys mirror in RTL.
- **Themeable.** CSS custom properties, light / dark / auto, or bring your own template.
- **Modern Angular.** Standalone, signals, zoneless-ready, SSR-safe, strictly typed.

## Install

```bash
npm install ngx-app-tour
```

Requires Angular 22+. No stylesheet to add: styles ship with the component.

## Quick start

```ts
import { Component, inject, OnInit } from '@angular/core';
import { TourAnchorDirective, TourService } from 'ngx-app-tour';

@Component({
  selector: 'app-root',
  imports: [TourAnchorDirective],
  template: `
    <input tourAnchor="search" placeholder="Search…" />
    <button tourAnchor="create">New report</button>
  `,
})
export class App implements OnInit {
  private tour = inject(TourService);

  ngOnInit() {
    // Runs on the first visit only.
    this.tour.startIfNotSeen('welcome', [
      { title: 'Welcome!', content: 'A quick look around.', placement: 'center' },
      { anchorId: 'search', title: 'Search', content: 'Find anything from here.' },
      { anchorId: 'create', title: 'Create', content: 'Click it to finish.', nextOn: 'click' },
    ]);
  }
}
```

That's it. Optional app-wide defaults:

```ts
// app.config.ts
import { provideAppTour } from 'ngx-app-tour';

export const appConfig: ApplicationConfig = {
  providers: [provideAppTour({ backdropClick: 'close', theme: 'auto' })],
};
```

## Guides

### Pointing at elements

Mark elements with `tourAnchor` and refer to them with `anchorId`, or use `target` for anything else:

```ts
{
  anchorId: 'save';
} // <button tourAnchor="save">
{
  target: '#billing .plan-card';
} // CSS selector
{
  target: this.chartRef.nativeElement;
} // element
{
  target: () => document.querySelector('.toast');
} // function
{
  placement: 'center';
} // no target: centered intro / outro
```

Targets that aren't rendered yet are waited for (`targetTimeout`, default 3000 ms). If one never shows up, `missingTarget` decides: `'skip'` (default), `'center'` or `'end'`.

The active anchor gets the `touranchor--is-active` class.

### Placement

`'top' | 'bottom' | 'left' | 'right'`, each with `-start` / `-end`, plus `'auto'` (default) and `'center'`. If the chosen side has no room the popover flips, then shifts along the edge, and the arrow keeps pointing at the target. Below `mobileBreakpoint` (600 px) it becomes a bottom sheet. Placements are written for LTR and mirror in RTL.

Sticky header covering targets? Set `scroll-padding-top` on `html`; the tour respects it when scrolling.

### Interactive steps

```ts
{ anchorId: 'name', allowInteractions: true, canAdvance: () => this.form.valid() },
{ anchorId: 'plan', nextOn: 'change' },
{ anchorId: 'save', nextOn: ['click', 'keydown'] },
```

- `allowInteractions` lets clicks and typing reach the highlighted element (form fields get focus).
- `nextOn` moves on when the event fires on the target, and disables Next and the arrow key meanwhile.
- `canAdvance` keeps Next disabled until it returns true. It's re-evaluated when the signals it reads change.

### Routes and hooks

```ts
{
  anchorId: 'invoice-row',
  route: '/billing',                         // navigated to first (needs Router)
  beforeShow: async ({ step }) => {
    await this.invoices.load();              // wait for data
    if (!this.invoices.any()) return false;  // false = skip this step
    step.title = `You have ${this.invoices.count()} invoices`;
  },
  onShow: () => this.menu.open(),
  onHide: () => this.menu.close(),
}
```

### Templates

Per step with `stepTemplate`, for a whole tour with `stepDefaults`, or app-wide:

```html
<ng-template tourStepTemplate let-step let-tour="tour" let-index="index" let-total="total">
  <h3>{{ step.title }}</h3>
  <p>{{ step.content }}</p>
  <button (click)="tour.prev()" [disabled]="!tour.hasPrev()">Back</button>
  <button (click)="tour.next()">{{ index + 1 === total ? 'Done' : 'Next' }}</button>
</ng-template>
```

`title` and `content` can also be templates, and `content` can be HTML with `html: true` (sanitized by Angular).

### Theming

Override any of these on `:root` or a parent:

| Variable                         | Default                                   |
| -------------------------------- | ----------------------------------------- |
| `--ngx-tour-accent` / `-dark`    | `#628200` / `#84bd00`                     |
| `--ngx-tour-accent-fg` / `-dark` | `#fff` / `#1c2a00`                        |
| `--ngx-tour-bg` / `-dark`        | `#fff` / `#1d2129`                        |
| `--ngx-tour-fg` / `-dark`        | `#1b1f27` / `#eef0f4`                     |
| `--ngx-tour-muted` / `-dark`     | `#5d6675` / `#9aa3b2`                     |
| `--ngx-tour-border` / `-dark`    | subtle line                               |
| `--ngx-tour-backdrop` / `-dark`  | `rgb(12 14 20 / .62)` / `rgb(0 0 0 / .7)` |
| `--ngx-tour-radius`              | `12px`                                    |
| `--ngx-tour-max-width`           | `340px`                                   |
| `--ngx-tour-font`                | system UI stack                           |
| `--ngx-tour-shadow`              | soft drop shadow                          |
| `--ngx-tour-z-index`             | `10000`                                   |
| `--ngx-tour-pulse-color`         | accent                                    |

`theme: 'auto'` follows `prefers-color-scheme`; `'light'` / `'dark'` force one. Per step: `backdropColor`, `spotlightPadding`, `spotlightRadius` (px or `'circle'`), `pulse`, `pulseColor`, `popoverClass`.

### Translations and RTL

```ts
provideAppTour({
  labels: {
    next: 'التالي',
    prev: 'السابق',
    done: 'تم',
    skip: 'تخطي',
    close: 'إغلاق',
    progress: '{current} من {total}',
  },
});
```

Direction is read from the page (`dir="rtl"`) or forced with `direction`.

### Show once

```ts
tour.startIfNotSeen('billing-intro', steps); // false if completed or skipped before
tour.isSeen('billing-intro');
tour.reset('billing-intro');
```

Closing with × or Escape doesn't count as seen; finishing or **Skip** does (turn off with `persist: false`). Store it on your server instead:

```ts
provideAppTour(
  {},
  {
    storage: {
      get: (k) => user.prefs[k] ?? null,
      set: (k, v) => api.savePref(k, v),
      remove: (k) => api.deletePref(k),
    },
  },
);
```

### Events and state

```ts
tour.events$.subscribe((e) => {
  if (e.type === 'end')
    analytics.track('tour_end', { tour: e.tourId, reason: e.reason, step: e.index });
});
```

Events: `start`, `show`, `hide`, `pause`, `resume`, `missingTarget`, `end` (with `reason`: `completed`, `skipped`, `closed`, `error`).

Signals: `status()`, `step()`, `index()`, `total()`, `steps()`, `target()`, `isActive()`, `transitioning()`.

### Keyboard

<kbd>→</kbd> next · <kbd>←</kbd> back · <kbd>Esc</kbd> close (mirrored in RTL; ignored while typing in a field; `keyboard: false` to disable).

## API

### `TourService`

| Method                                 |                                                                    |
| -------------------------------------- | ------------------------------------------------------------------ |
| `start(steps, options?)`               | Start a tour. `options.at` starts at a step id or index.           |
| `start(id, options?)`                  | Start a tour registered with `define()`.                           |
| `define(id, steps, options?)`          | Register a tour by id.                                             |
| `startIfNotSeen(id, steps?, options?)` | Start unless completed/skipped before. Returns whether it started. |
| `next()` `prev()` `goTo(idOrIndex)`    | Move. `next()` on the last step completes the tour.                |
| `end()` `skip()`                       | Close (not remembered) or skip (remembered).                       |
| `pause()` `resume()` `toggle(pause?)`  | Hide and bring back the current step.                              |
| `hasNext()` `hasPrev()`                |                                                                    |
| `isSeen(id)` `reset(id)`               | Persistence.                                                       |

### Tour options

| Option                                    | Default  |                                                      |
| ----------------------------------------- | -------- | ---------------------------------------------------- |
| `id`                                      | –        | Used in events and for `persist`.                    |
| `stepDefaults`                            | `{}`     | Merged into every step.                              |
| `backdropClick`                           | `'none'` | `'none'` (popover nudges), `'next'`, `'close'`.      |
| `keyboard`                                | `true`   |                                                      |
| `showProgress` / `showSkip` / `showClose` | `true`   |                                                      |
| `persist`                                 | `true`   | Remember completed/skipped tours with an `id`.       |
| `mobileBreakpoint`                        | `600`    | Bottom sheet below this width. `0` disables.         |
| `theme`                                   | `'auto'` | `'light'`, `'dark'`, `'auto'`.                       |
| `direction`                               | `'auto'` | `'ltr'`, `'rtl'`, `'auto'`.                          |
| `labels`                                  | English  | `next`, `prev`, `done`, `skip`, `close`, `progress`. |
| `restoreFocus`                            | `true`   | Return focus to where it was.                        |

### Step options

| Option                                                                                           |                                                                         |
| ------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------- |
| `id`                                                                                             | Refer to the step from `goTo`, `nextStep`, `prevStep`, `start({ at })`. |
| `anchorId` / `target`                                                                            | What to highlight. Neither = centered step.                             |
| `title`, `content`, `html`                                                                       | Text, HTML, or templates.                                               |
| `stepTemplate`                                                                                   | Replace the popover body.                                               |
| `placement`, `offset`, `popoverClass`                                                            | Popover position and look.                                              |
| `route`                                                                                          | URL or commands to navigate to first.                                   |
| `nextStep`, `prevStep`                                                                           | Branch to another step.                                                 |
| `beforeShow`, `onShow`, `onHide`                                                                 | Hooks. `beforeShow` may be async and return `false` to skip.            |
| `allowInteractions`, `nextOn`, `canAdvance`, `duration`                                          | Interaction and auto-advance.                                           |
| `disableBackdrop`, `backdropColor`, `spotlightPadding`, `spotlightRadius`, `pulse`, `pulseColor` | Spotlight.                                                              |
| `preventScrolling`, `targetTimeout`, `missingTarget`                                             | Finding and showing the target.                                         |
| `prevBtnTitle`, `nextBtnTitle`, `endBtnTitle`                                                    | Per-step labels.                                                        |
| `data`                                                                                           | Anything, for your templates.                                           |

## Upgrading from 1.x

Most 1.x code keeps working (`initialize`, `startAt`, `NgxAppTour.forRoot()`, `IStepOption`, legacy placement names). See [docs/MIGRATION.md](https://github.com/hamdiwanis/ngx-app-tour/blob/master/docs/MIGRATION.md).

## Develop

```bash
npm install
npm start          # demo at http://localhost:4200
npm test           # unit tests
npm run build:lib  # dist/ngx-app-tour
```

## License

MIT © Hamdi Wanis
