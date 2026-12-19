export type DemoId =
  | 'quick'
  | 'targets'
  | 'placement'
  | 'interactive'
  | 'template'
  | 'theme'
  | 'rtl'
  | 'events'
  | 'once';

export type FeatureIcon =
  'zero' | 'spot' | 'flip' | 'tap' | 'route' | 'check' | 'a11y' | 'globe' | 'ng';

export type Block =
  | { kind: 'p'; html: string }
  | { kind: 'h'; text: string }
  | { kind: 'code'; code: string; lang?: 'ts' | 'html' | 'css' | 'bash'; title?: string }
  | { kind: 'table'; head: string[]; rows: string[][] }
  | { kind: 'demo'; demo: DemoId }
  | { kind: 'features'; items: { icon: FeatureIcon; title: string; text: string }[] }
  | { kind: 'note'; html: string; tone?: 'tip' | 'warn' };

export interface Section {
  id: string;
  group: string;
  title: string;
  lead: string;
  blocks: Block[];
}

const p = (html: string): Block => ({ kind: 'p', html });
const h = (text: string): Block => ({ kind: 'h', text });
const code = (c: string, lang: 'ts' | 'html' | 'css' | 'bash' = 'ts', title?: string): Block => ({
  kind: 'code',
  code: c,
  lang,
  title,
});
const table = (head: string[], rows: string[][]): Block => ({ kind: 'table', head, rows });
const demo = (d: DemoId): Block => ({ kind: 'demo', demo: d });
const note = (html: string, tone: 'tip' | 'warn' = 'tip'): Block => ({ kind: 'note', html, tone });

export const SECTIONS: Section[] = [
  // ---------------------------------------------------------------- getting started
  {
    id: 'getting-started',
    group: 'Getting started',
    title: 'Introduction',
    lead: 'Product tours, onboarding and feature walkthroughs for Angular, with no dependencies beyond Angular itself.',
    blocks: [
      p(
        'ngx-app-tour highlights parts of your app one step at a time, with a popover that explains each one. It is built for real apps: targets that load late, steps on other routes, steps the user has to <em>do</em>, and tours that should only show once.',
      ),
      {
        kind: 'features',
        items: [
          {
            icon: 'zero',
            title: 'Zero dependencies',
            text: 'Own positioning, spotlight and scrolling. No CDK, no UI kit. ~14 kB gzipped.',
          },
          {
            icon: 'spot',
            title: 'Moving spotlight',
            text: 'Morphs between targets and follows them through scrolling and resizing.',
          },
          {
            icon: 'flip',
            title: 'Always on screen',
            text: 'Flips and shifts to stay visible; a bottom sheet on phones.',
          },
          {
            icon: 'tap',
            title: 'Interactive',
            text: 'Wait for a click, a key, a valid form, or any DOM event.',
          },
          {
            icon: 'route',
            title: 'Real-app ready',
            text: 'Waits for lazy content, navigates routes, runs async hooks.',
          },
          {
            icon: 'check',
            title: 'Shows once',
            text: 'Remembers completed or skipped tours; storage is pluggable.',
          },
          {
            icon: 'a11y',
            title: 'Accessible',
            text: 'Dialog semantics, focus management, keyboard, reduced motion.',
          },
          {
            icon: 'globe',
            title: 'Global',
            text: 'Translatable labels; placements and keys mirror in RTL.',
          },
          {
            icon: 'ng',
            title: 'Modern Angular',
            text: 'Standalone, signals, zoneless-ready, SSR-safe, strictly typed.',
          },
        ],
      },
      demo('quick'),
    ],
  },
  {
    id: 'installation',
    group: 'Getting started',
    title: 'Installation',
    lead: 'One package, no stylesheet to register.',
    blocks: [
      code('npm install ngx-app-tour', 'bash'),
      p(
        'Requires Angular 22 or newer. Styles ship with the component, so there is nothing to add to <code>angular.json</code>.',
      ),
      p('App-wide defaults are optional:'),
      code(
        `import { provideAppTour } from 'ngx-app-tour';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAppTour({ backdropClick: 'close', theme: 'auto' }),
  ],
};`,
        'ts',
        'app.config.ts',
      ),
      note('Still on NgModules? <code>NgxAppTour.forRoot(options)</code> does the same.'),
    ],
  },
  {
    id: 'quick-start',
    group: 'Getting started',
    title: 'Quick start',
    lead: 'Mark the elements, describe the steps, start the tour.',
    blocks: [
      code(
        `<input tourAnchor="search" placeholder="Search…" />
<button tourAnchor="create">New report</button>`,
        'html',
        'app.html',
      ),
      code(
        `import { Component, inject, OnInit } from '@angular/core';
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
}`,
        'ts',
        'app.ts',
      ),
      demo('quick'),
    ],
  },

  // ---------------------------------------------------------------- guides
  {
    id: 'targets',
    group: 'Guides',
    title: 'Targets',
    lead: 'Point a step at an anchor, a selector, an element, a function, or nothing at all.',
    blocks: [
      code(
        `{ anchorId: 'save' }                                 // <button tourAnchor="save">
{ target: '#billing .plan-card' }                    // CSS selector
{ target: this.chartRef.nativeElement }              // element
{ target: () => document.querySelector('.toast') }   // function
{ placement: 'center' }                              // no target: intro / outro`,
      ),
      p(
        "Targets that are not rendered yet are waited for, up to <code>targetTimeout</code> (3000 ms by default). If one never appears, <code>missingTarget</code> decides what happens: <code>'skip'</code> (default), <code>'center'</code> or <code>'end'</code>.",
      ),
      demo('targets'),
      p(
        'The active anchor gets the <code>touranchor--is-active</code> class, if you want to style it.',
      ),
    ],
  },
  {
    id: 'placement',
    group: 'Guides',
    title: 'Placement',
    lead: 'Pick a side; the popover takes care of staying on screen.',
    blocks: [
      p(
        '<code>top</code>, <code>bottom</code>, <code>left</code> and <code>right</code>, each with <code>-start</code> or <code>-end</code>, plus <code>auto</code> (default) and <code>center</code>. When the chosen side has no room the popover flips to the opposite side, then shifts along the edge, and the arrow keeps pointing at the target.',
      ),
      demo('placement'),
      note(
        'A sticky header covering your targets? Set <code>scroll-padding-top</code> on <code>html</code>; the tour respects it when scrolling.',
      ),
      p(
        'Below <code>mobileBreakpoint</code> (600 px by default) the popover becomes a bottom sheet and targets are scrolled above it.',
      ),
    ],
  },
  {
    id: 'interactive',
    group: 'Guides',
    title: 'Interactive steps',
    lead: 'Let users do the thing instead of reading about it.',
    blocks: [
      code(
        `{ anchorId: 'name', allowInteractions: true, canAdvance: () => this.form.valid() },
{ anchorId: 'plan', nextOn: 'change' },
{ anchorId: 'save', nextOn: ['click', 'keydown'] },
{ anchorId: 'stat', duration: 2000 },   // auto-advance`,
      ),
      table(
        ['Option', 'What it does'],
        [
          [
            '<code>allowInteractions</code>',
            'Clicks and typing reach the highlighted element. Form fields get focus.',
          ],
          [
            '<code>nextOn</code>',
            'Moves on when the event fires on the target. Disables Next and the arrow key meanwhile.',
          ],
          [
            '<code>canAdvance</code>',
            'Keeps Next disabled until it returns true. Re-evaluated when the signals it reads change.',
          ],
          ['<code>duration</code>', 'Moves on after this many ms, with a countdown bar.'],
        ],
      ),
      demo('interactive'),
    ],
  },
  {
    id: 'routes-and-hooks',
    group: 'Guides',
    title: 'Routes & hooks',
    lead: 'Tours that span pages, load data, or adapt to what the user has.',
    blocks: [
      code(
        `{
  anchorId: 'invoice-row',
  route: '/billing',                         // navigated to first
  beforeShow: async ({ step }) => {
    await this.invoices.load();              // wait for data
    if (!this.invoices.any()) return false;  // false = skip this step
    step.title = \`You have \${this.invoices.count()} invoices\`;
  },
  onShow: () => this.menu.open(),
  onHide: () => this.menu.close(),
}`,
      ),
      p(
        '<code>route</code> takes a URL or router commands. Steps can also branch with <code>nextStep</code> and <code>prevStep</code> (a step id or index).',
      ),
    ],
  },
  {
    id: 'templates',
    group: 'Guides',
    title: 'Templates',
    lead: 'Use the default popover, or render your own.',
    blocks: [
      p(
        'Set <code>stepTemplate</code> on a step, on a whole tour through <code>stepDefaults</code>, or app-wide with <code>tourStepTemplate</code>. The context is typed.',
      ),
      code(
        `<ng-template tourStepTemplate let-step let-tour="tour" let-index="index" let-total="total">
  <h3>{{ step.title }}</h3>
  <p>{{ step.content }}</p>
  <button (click)="tour.prev()" [disabled]="!tour.hasPrev()">Back</button>
  <button (click)="tour.next()">{{ index + 1 === total ? 'Done' : 'Next' }}</button>
</ng-template>`,
        'html',
      ),
      demo('template'),
      p(
        '<code>title</code> and <code>content</code> can also be templates, and <code>content</code> can be HTML with <code>html: true</code> (sanitized by Angular).',
      ),
    ],
  },
  {
    id: 'theming',
    group: 'Guides',
    title: 'Theming',
    lead: 'CSS custom properties, light / dark / auto.',
    blocks: [
      code(
        `:root {
  --ngx-tour-accent: #628200;
  --ngx-tour-radius: 16px;
  --ngx-tour-backdrop: rgb(20 30 0 / 0.6);
  --ngx-tour-font: 'Inter', sans-serif;
}`,
        'css',
        'styles.css',
      ),
      demo('theme'),
      table(
        ['Variable', 'Default'],
        [
          [
            '<code>--ngx-tour-accent</code> / <code>-dark</code>',
            '<code>#628200</code> / <code>#84bd00</code>',
          ],
          [
            '<code>--ngx-tour-accent-fg</code> / <code>-dark</code>',
            '<code>#fff</code> / <code>#1c2a00</code>',
          ],
          [
            '<code>--ngx-tour-bg</code> / <code>-dark</code>',
            '<code>#fff</code> / <code>#1d2129</code>',
          ],
          [
            '<code>--ngx-tour-fg</code> / <code>-dark</code>',
            '<code>#1b1f27</code> / <code>#eef0f4</code>',
          ],
          [
            '<code>--ngx-tour-muted</code> / <code>-dark</code>',
            '<code>#5d6675</code> / <code>#9aa3b2</code>',
          ],
          ['<code>--ngx-tour-backdrop</code> / <code>-dark</code>', 'dim layer colour'],
          ['<code>--ngx-tour-radius</code>', '<code>12px</code>'],
          ['<code>--ngx-tour-max-width</code>', '<code>340px</code>'],
          ['<code>--ngx-tour-font</code>', 'system UI stack'],
          ['<code>--ngx-tour-shadow</code>', 'soft drop shadow'],
          ['<code>--ngx-tour-z-index</code>', '<code>10000</code>'],
          ['<code>--ngx-tour-pulse-color</code>', 'accent'],
        ],
      ),
      p(
        "Per step: <code>backdropColor</code>, <code>spotlightPadding</code>, <code>spotlightRadius</code> (px or <code>'circle'</code>), <code>pulse</code>, <code>pulseColor</code>, <code>popoverClass</code>.",
      ),
    ],
  },
  {
    id: 'i18n-rtl',
    group: 'Guides',
    title: 'Translations & RTL',
    lead: 'Every label is configurable; layouts mirror in right-to-left.',
    blocks: [
      code(
        `provideAppTour({
  labels: {
    next: 'التالي', prev: 'السابق', done: 'تم',
    skip: 'تخطي', close: 'إغلاق', progress: '{current} من {total}',
  },
});`,
      ),
      p(
        'Direction is read from the page (<code>dir="rtl"</code>) or forced with <code>direction</code>. Placements are written for LTR and mirror automatically, and so do the arrow keys.',
      ),
      demo('rtl'),
    ],
  },
  {
    id: 'show-once',
    group: 'Guides',
    title: 'Show once',
    lead: 'Onboarding that doesn’t nag.',
    blocks: [
      code(
        `tour.startIfNotSeen('billing-intro', steps);  // false if completed or skipped before
tour.isSeen('billing-intro');
tour.reset('billing-intro');`,
      ),
      p(
        'Finishing or pressing <strong>Skip</strong> marks a tour as seen; closing with × or Escape does not. Turn it off with <code>persist: false</code>, or keep it on your server:',
      ),
      code(
        `provideAppTour({}, {
  storage: {
    get: (key) => user.prefs[key] ?? null,
    set: (key, value) => api.savePref(key, value),
    remove: (key) => api.deletePref(key),
  },
});`,
      ),
      demo('once'),
    ],
  },
  {
    id: 'events',
    group: 'Guides',
    title: 'Events & signals',
    lead: 'Typed events for analytics; signals for templates.',
    blocks: [
      code(
        `tour.events$.subscribe((e) => {
  if (e.type === 'end') {
    analytics.track('tour_end', { tour: e.tourId, reason: e.reason, step: e.index });
  }
});`,
      ),
      p(
        'Events: <code>start</code>, <code>show</code>, <code>hide</code>, <code>pause</code>, <code>resume</code>, <code>missingTarget</code>, <code>end</code> (with <code>reason</code>: <code>completed</code>, <code>skipped</code>, <code>closed</code>, <code>error</code>).',
      ),
      p(
        'Signals: <code>status()</code>, <code>step()</code>, <code>index()</code>, <code>total()</code>, <code>steps()</code>, <code>target()</code>, <code>isActive()</code>, <code>transitioning()</code>.',
      ),
      demo('events'),
    ],
  },
  {
    id: 'accessibility',
    group: 'Guides',
    title: 'Keyboard & accessibility',
    lead: 'Usable without a mouse, and announced properly.',
    blocks: [
      table(
        ['Key', 'Action'],
        [
          ['<kbd>→</kbd>', 'Next (mirrored in RTL)'],
          ['<kbd>←</kbd>', 'Back'],
          ['<kbd>Esc</kbd>', 'Close'],
        ],
      ),
      p(
        'Shortcuts are ignored while typing in a field, and can be turned off with <code>keyboard: false</code>.',
      ),
      p(
        'The popover is a labelled <code>role="dialog"</code>. Focus moves into it on every step (or into the target field on interactive steps) and returns to where it was when the tour ends. Animations are cut down under <code>prefers-reduced-motion</code>.',
      ),
    ],
  },

  // ---------------------------------------------------------------- reference
  {
    id: 'tour-service',
    group: 'Reference',
    title: 'TourService',
    lead: 'Runs tours. One at a time. Inject it anywhere.',
    blocks: [
      table(
        ['Method', 'Description'],
        [
          [
            '<code>start(steps, options?)</code>',
            'Start a tour. <code>options.at</code> starts at a step id or index.',
          ],
          [
            '<code>start(id, options?)</code>',
            'Start a tour registered with <code>define()</code>.',
          ],
          ['<code>define(id, steps, options?)</code>', 'Register a tour by id.'],
          [
            '<code>startIfNotSeen(id, steps?, options?)</code>',
            'Start unless completed or skipped before. Returns whether it started.',
          ],
          [
            '<code>next()</code> · <code>prev()</code> · <code>goTo(idOrIndex)</code>',
            'Move. <code>next()</code> on the last step completes the tour.',
          ],
          [
            '<code>end()</code> · <code>skip()</code>',
            'Close (not remembered) or skip (remembered).',
          ],
          [
            '<code>pause()</code> · <code>resume()</code> · <code>toggle(pause?)</code>',
            'Hide and bring back the current step.',
          ],
          ['<code>hasNext()</code> · <code>hasPrev()</code>', ''],
          ['<code>isSeen(id)</code> · <code>reset(id)</code>', 'Persistence.'],
        ],
      ),
      h('Signals'),
      table(
        ['Signal', 'Type'],
        [
          ['<code>status</code>', "<code>'idle' | 'running' | 'paused'</code>"],
          ['<code>step</code>', '<code>TourStep | null</code>'],
          ['<code>index</code> · <code>total</code>', '<code>number</code>'],
          ['<code>steps</code>', '<code>readonly TourStep[]</code>'],
          ['<code>target</code>', '<code>Element | null</code>'],
          ['<code>isActive</code> · <code>transitioning</code>', '<code>boolean</code>'],
          ['<code>options</code>', 'resolved options of the running tour'],
        ],
      ),
    ],
  },
  {
    id: 'tour-options',
    group: 'Reference',
    title: 'Tour options',
    lead: 'Passed to start(), define(), or provideAppTour() as app-wide defaults.',
    blocks: [
      table(
        ['Option', 'Default', 'Description'],
        [
          ['<code>id</code>', '–', 'Used in events and for <code>persist</code>.'],
          ['<code>stepDefaults</code>', '<code>{}</code>', 'Merged into every step.'],
          [
            '<code>backdropClick</code>',
            "<code>'none'</code>",
            "<code>'none'</code> (popover nudges), <code>'next'</code>, <code>'close'</code>.",
          ],
          ['<code>keyboard</code>', '<code>true</code>', 'Arrow keys and Escape.'],
          ['<code>showProgress</code>', '<code>true</code>', 'Progress bar and “2 of 5”.'],
          ['<code>showSkip</code> · <code>showClose</code>', '<code>true</code>', ''],
          [
            '<code>persist</code>',
            '<code>true</code>',
            'Remember completed / skipped tours that have an <code>id</code>.',
          ],
          [
            '<code>mobileBreakpoint</code>',
            '<code>600</code>',
            'Bottom sheet below this width. <code>0</code> disables.',
          ],
          [
            '<code>theme</code>',
            "<code>'auto'</code>",
            "<code>'light'</code>, <code>'dark'</code>, <code>'auto'</code>.",
          ],
          [
            '<code>direction</code>',
            "<code>'auto'</code>",
            "<code>'ltr'</code>, <code>'rtl'</code>, <code>'auto'</code>.",
          ],
          [
            '<code>labels</code>',
            'English',
            '<code>next</code>, <code>prev</code>, <code>done</code>, <code>skip</code>, <code>close</code>, <code>progress</code>.',
          ],
          ['<code>restoreFocus</code>', '<code>true</code>', 'Return focus to where it was.'],
        ],
      ),
    ],
  },
  {
    id: 'step-options',
    group: 'Reference',
    title: 'Step options',
    lead: 'Everything a step can say about itself.',
    blocks: [
      table(
        ['Option', 'Description'],
        [
          [
            '<code>id</code>',
            'For <code>goTo</code>, <code>nextStep</code>, <code>prevStep</code>, <code>start({ at })</code>.',
          ],
          [
            '<code>anchorId</code> · <code>target</code>',
            'What to highlight. Neither = centered step.',
          ],
          [
            '<code>title</code> · <code>content</code> · <code>html</code>',
            'Text, HTML, or templates.',
          ],
          ['<code>stepTemplate</code>', 'Replace the popover body.'],
          [
            '<code>placement</code> · <code>offset</code> · <code>popoverClass</code>',
            'Position and look.',
          ],
          ['<code>route</code>', 'URL or commands to navigate to first.'],
          ['<code>nextStep</code> · <code>prevStep</code>', 'Branch to another step.'],
          [
            '<code>beforeShow</code> · <code>onShow</code> · <code>onHide</code>',
            'Hooks. <code>beforeShow</code> may be async and return <code>false</code> to skip.',
          ],
          [
            '<code>allowInteractions</code> · <code>nextOn</code> · <code>canAdvance</code> · <code>duration</code>',
            'Interaction and auto-advance.',
          ],
          ['<code>disableBackdrop</code> · <code>backdropColor</code>', 'Dim layer.'],
          [
            '<code>spotlightPadding</code> · <code>spotlightRadius</code> · <code>pulse</code> · <code>pulseColor</code>',
            'Spotlight.',
          ],
          [
            '<code>preventScrolling</code> · <code>targetTimeout</code> · <code>missingTarget</code>',
            'Finding and showing the target.',
          ],
          [
            '<code>prevBtnTitle</code> · <code>nextBtnTitle</code> · <code>endBtnTitle</code>',
            'Per-step labels.',
          ],
          ['<code>data</code>', 'Anything, for your templates.'],
        ],
      ),
    ],
  },

  // ---------------------------------------------------------------- more
  {
    id: 'migration',
    group: 'More',
    title: 'Upgrading from 1.x',
    lead: 'Most 1.x code keeps working through deprecated aliases.',
    blocks: [
      h('Required'),
      p(
        '1. Angular 22+. 2. Remove <code>node_modules/ngx-app-tour/styles/styles.css</code> from <code>angular.json</code>. 3. Drop <code>@angular/cdk</code> if you only had it for this library. 4. If you styled the old <code>ant-popover</code> classes, move to the CSS variables.',
      ),
      h('Recommended'),
      table(
        ['1.x', '2.0'],
        [
          ['<code>NgxAppTour.forRoot()</code>', '<code>provideAppTour()</code>'],
          [
            '<code>initialize(steps, defaults); start()</code>',
            '<code>start(steps, { stepDefaults })</code>',
          ],
          [
            '<code>startAt(x)</code>',
            '<code>start(steps, { at: x })</code> or <code>goTo(x)</code>',
          ],
          ['<code>getStatus() === TourState.ON</code>', "<code>status() === 'running'</code>"],
          ['<code>currentStep</code>', '<code>step()</code>'],
          ['<code>stepShow$</code>, <code>end$</code>, …', '<code>events$</code>'],
          [
            '<code>IStepOption</code> · <code>stepId</code>',
            '<code>TourStep</code> · <code>id</code>',
          ],
          [
            '<code>enableRippleEffect</code> · <code>rippleColor</code>',
            '<code>pulse</code> · <code>pulseColor</code>',
          ],
          ["<code>placement: 'topLeft'</code>", "<code>'top-start'</code> (old names still work)"],
        ],
      ),
      h('Behaviour changes'),
      p(
        "Clicking the backdrop no longer ends the tour (use <code>backdropClick: 'close'</code>). Missing targets are waited for, then skipped. Duplicate anchor ids warn instead of throwing. Keyboard shortcuts fire once per tour and are ignored in text fields.",
      ),
    ],
  },
];

export const GROUPS = [...new Set(SECTIONS.map((s) => s.group))];

/** Plain text of a section, for search. */
export function sectionText(s: Section): string {
  const strip = (x: string) => x.replace(/<[^>]+>/g, ' ');
  return [
    s.title,
    s.lead,
    ...s.blocks.map((b) =>
      b.kind === 'p' || b.kind === 'note'
        ? strip(b.html)
        : b.kind === 'h'
          ? b.text
          : b.kind === 'code'
            ? b.code
            : b.kind === 'table'
              ? b.rows.flat().map(strip).join(' ')
              : b.kind === 'features'
                ? b.items.map((f) => `${f.title} ${f.text}`).join(' ')
                : '',
    ),
  ]
    .join(' ')
    .toLowerCase();
}
