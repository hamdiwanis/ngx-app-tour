export const SNIPPETS = {
  install: `npm install ngx-app-tour`,

  quick: `import { Component, inject } from '@angular/core';
import { TourAnchorDirective, TourService } from 'ngx-app-tour';

@Component({
  selector: 'app-root',
  imports: [TourAnchorDirective],
  template: \`
    <input tourAnchor="search" placeholder="Search…" />
    <button tourAnchor="new" (click)="create()">New report</button>
  \`,
})
export class App {
  private tour = inject(TourService);

  ngOnInit() {
    this.tour.startIfNotSeen('welcome', [
      { anchorId: 'search', title: 'Search', content: 'Find anything.' },
      { anchorId: 'new', title: 'Create', content: 'Click to continue.', nextOn: 'click' },
    ]);
  }
}`,

  interactive: `this.tour.start([
  {
    anchorId: 'name',
    title: 'Type your name',
    allowInteractions: true,
    // Reactive: reads a signal, Next unlocks by itself
    canAdvance: () => this.name().length >= 2,
  },
  { anchorId: 'agree', nextOn: 'change' },
  {
    anchorId: 'submit',
    beforeShow: ({ step }) => { step.title = 'Hi ' + this.name(); },
  },
]);`,

  custom: `<ng-template #custom let-step let-tour="tour"
             let-index="index" let-total="total">
  <img src="/tour-art.svg" alt="" />
  <h3>{{ step.title }}</h3>
  <p>{{ step.content }}</p>
  <button (click)="tour.next()">{{ index + 1 }} / {{ total }} →</button>
</ng-template>

<!-- or app-wide: <ng-template tourStepTemplate let-step>…</ng-template> -->

this.tour.start(steps, { stepDefaults: { stepTemplate: this.custom } });`,

  auto: `this.tour.start(
  stats.map((s) => ({ anchorId: s.id, content: s.label, duration: 1800 })),
  { showSkip: false, backdropClick: 'close' },
);`,

  dynamic: `{
  target: '#late-card',      // selector, element or () => element
  targetTimeout: 4000,       // wait for it to render
},
{
  target: '#does-not-exist',
  missingTarget: 'center',   // or 'skip' (default) / 'end'
}`,

  theming: `/* styles.css */
:root {
  --ngx-tour-accent: #e11d48;
  --ngx-tour-radius: 16px;
  --ngx-tour-backdrop: rgb(20 10 40 / 0.6);
  --ngx-tour-font: 'Inter', sans-serif;
}

// app.config.ts
provideAppTour({ theme: 'auto', backdropClick: 'close' })`,

  rtl: `this.tour.start(steps, {
  labels: {
    next: 'التالي', prev: 'السابق', done: 'تم',
    skip: 'تخطي', progress: '{current} من {total}',
  },
});
// placements, arrow keys and layout mirror when dir="rtl"`,

  events: `this.tour.events$.subscribe((e) => {
  if (e.type === 'end') analytics.track('tour_end', { reason: e.reason, step: e.index });
});

// or read signals in templates
tour.status()   tour.index()   tour.step()   tour.total()`,
};
