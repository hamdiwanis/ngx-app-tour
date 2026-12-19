# Getting started

ngx-app-tour highlights parts of your app one step at a time, with a popover that explains each one. It's built for real apps: targets that load late, steps on other routes, steps the user has to *do*, and tours that should only show once.

## Install

```sh
npm install ngx-app-tour
```

It needs Angular 22 or newer. The styles ship with the component, so there's nothing to add to `angular.json`.

App-wide defaults are optional:

```ts [app.config.ts]
import { provideAppTour } from 'ngx-app-tour';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAppTour({ backdropClick: 'close', theme: 'auto' }),
  ],
};
```

::: tip Still on NgModules?
`NgxAppTour.forRoot(options)` does the same thing.
:::

## Your first tour

Mark the elements you want to point at:

```html [app.html]
<input tourAnchor="search" placeholder="Search…" />
<button tourAnchor="create">New report</button>
```

Then describe the steps and start the tour:

```ts [app.ts]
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
    // Runs on the first visit only
    this.tour.startIfNotSeen('welcome', [
      { title: 'Welcome!', content: 'A quick look around.', placement: 'center' },
      { anchorId: 'search', title: 'Search', content: 'Find anything from here.' },
      { anchorId: 'create', title: 'Create', content: 'Click it to finish.', nextOn: 'click' },
    ]);
  }
}
```

Try it:

<LiveExample id="quick" :height="160" />

## Next steps

- [Targets](/guide/targets): anchors, selectors, elements, and targets that load late.
- [Interactive steps](/guide/interactive): let users do the thing.
- [Theming](/guide/theming): match your design system.
