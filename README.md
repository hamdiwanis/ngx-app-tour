<p align="center">
  <a href="https://hamdiwanis.github.io/ngx-app-tour/">
    <img src="https://raw.githubusercontent.com/hamdiwanis/ngx-app-tour/master/logo.png" alt="ngx-app-tour" width="140">
  </a>
</p>

<h1 align="center">ngx-app-tour</h1>

<h3 align="center">Product tours for Angular</h3>

<p align="center">
  Spotlight any element, guide users step by step, and wait for them to act.<br>
  Signals, SSR and RTL included, with zero dependencies.
</p>

<p align="center">
  <a href="https://github.com/hamdiwanis/ngx-app-tour/actions/workflows/ci.yml"><img src="https://github.com/hamdiwanis/ngx-app-tour/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI"></a>
  <a href="https://www.npmjs.com/package/ngx-app-tour"><img src="https://img.shields.io/npm/v/ngx-app-tour?color=628200" alt="npm"></a>
  <img src="https://img.shields.io/badge/angular-22%2B-dd0031" alt="Angular 22+">
  <img src="https://img.shields.io/badge/dependencies-0-628200" alt="Zero dependencies">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue" alt="License: MIT"></a>
</p>

<p align="center">
  <a href="https://hamdiwanis.github.io/ngx-app-tour/"><b>Documentation</b></a> ·
  <a href="https://hamdiwanis.github.io/ngx-app-tour/getting-started">Getting started</a> ·
  <a href="https://hamdiwanis.github.io/ngx-app-tour/demo/">Playground</a> ·
  <a href="CONTRIBUTING.md">Contributing</a> ·
  <a href="CHANGELOG.md">Changelog</a>
</p>

---

```ts
inject(TourService).startIfNotSeen('welcome', [
  { title: 'Welcome!', content: 'A quick look around.', placement: 'center' },
  { anchorId: 'search', title: 'Search', content: 'Find anything from here.' },
  { anchorId: 'create', title: 'Create', content: 'Click it to finish.', nextOn: 'click' },
]);
```

## Why ngx-app-tour?

A tooltip that points at a button is an afternoon's work. A tour that holds up in a real app is not: targets load late or live on another route, popovers run off screen or under a sticky header, keyboard and screen reader users get stuck, and the tour shows again on every visit.

| | Hand-rolled tour | **ngx-app-tour** |
|---|---|---|
| Targets that load late, or on another route | breaks | **waits, navigates** |
| Popover near an edge, or on a phone | runs off screen | **flips, shifts, bottom sheet** |
| Steps the user has to do | – | **`nextOn`, `canAdvance`** |
| Keyboard, focus, screen readers | rarely | **built in** |
| Shows once per user | – | **`startIfNotSeen()`** |

## Features

- **Moving spotlight.** Morphs from target to target and follows it through scrolling, resizing and layout shifts.
- **Always on screen.** The popover flips and shifts to stay visible, and becomes a bottom sheet on phones.
- **Steps users do.** Wait for a click, a key press, a valid form, or any DOM event.
- **Real-app ready.** Waits for lazy content, navigates between routes, runs async hooks, skips steps that don't apply.
- **Shows once.** Remembers completed or skipped tours; storage is pluggable, so it can live on your server.
- **Accessible.** `role="dialog"`, focus moved in and restored after, full keyboard control, `prefers-reduced-motion`.
- **Global.** Every label translatable; placements, arrows and keys mirror in RTL.
- **Themeable.** CSS custom properties, light, dark or auto, or your own template.
- **Modern Angular.** Standalone, signals, zoneless-ready, SSR-safe, strictly typed. About 14 kB gzipped.

## Installation

```sh
npm install ngx-app-tour
```

Requires Angular 22 or newer. There's no stylesheet to add: styles ship with the component.

## Quick start

Mark the elements:

```html
<input tourAnchor="search" placeholder="Search…" />
<button tourAnchor="create">New report</button>
```

Start the tour:

```ts
import { Component, inject, OnInit } from '@angular/core';
import { TourAnchorDirective, TourService } from 'ngx-app-tour';

@Component({
  selector: 'app-root',
  imports: [TourAnchorDirective],
  templateUrl: './app.html',
})
export class App implements OnInit {
  private tour = inject(TourService);

  ngOnInit() {
    this.tour.startIfNotSeen('welcome', [
      { title: 'Welcome!', content: 'A quick look around.', placement: 'center' },
      { anchorId: 'search', title: 'Search', content: 'Find anything from here.' },
      { anchorId: 'create', title: 'Create', content: 'Click it to finish.', nextOn: 'click' },
    ]);
  }
}
```

App-wide defaults are optional: `provideAppTour({ backdropClick: 'close', theme: 'auto' })` in `app.config.ts`.

## Documentation

| | |
|---|---|
| [Getting started](https://hamdiwanis.github.io/ngx-app-tour/getting-started) | Install, first tour, app-wide defaults |
| [Guides](https://hamdiwanis.github.io/ngx-app-tour/guide/targets) | Targets, placement, interactive steps, routes, templates, theming, RTL, show once, events |
| [Reference](https://hamdiwanis.github.io/ngx-app-tour/reference/tour-service) | `TourService`, tour options, step options |
| [Upgrading from 1.x](https://hamdiwanis.github.io/ngx-app-tour/project/migration) | Most 1.x code keeps working; the few required changes |
| [Playground](https://hamdiwanis.github.io/ngx-app-tour/demo/) | Every feature, live |

## Contributing

Bug reports, fixes and docs are welcome. Start with [CONTRIBUTING.md](CONTRIBUTING.md); for security problems, see [SECURITY.md](SECURITY.md). This project follows a [Code of Conduct](CODE_OF_CONDUCT.md).

```sh
npm install
npm test           # unit tests
npm start          # playground at http://localhost:4200
npm run docs:dev   # docs at http://localhost:5173/ngx-app-tour/
```

## License

ngx-app-tour is licensed under the [MIT License](LICENSE).
