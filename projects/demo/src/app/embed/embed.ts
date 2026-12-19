import {
  Component,
  DestroyRef,
  effect,
  inject,
  input,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { Placement, TourAnchorDirective, TourEvent, TourOptions, TourService } from 'ngx-app-tour';
import { Site, Theme } from '../shared/site';

/**
 * One live example on its own page, for the docs site to embed in an iframe:
 * /embed/:id?theme=dark. The docs pass the theme so both stay in step.
 */
@Component({
  selector: 'app-embed',
  imports: [TourAnchorDirective],
  templateUrl: './embed.html',
  styleUrl: './embed.css',
})
export class Embed {
  /** Route param `:id`. */
  readonly id = input<string>('quick');
  /** Query param `theme`. */
  readonly theme = input<Theme | undefined>();

  protected readonly site = inject(Site);
  protected readonly tour = inject(TourService);
  private readonly customTpl = viewChild<TemplateRef<unknown>>('custom');

  constructor() {
    effect(() => {
      const v = this.theme();
      if (v === 'light' || v === 'dark') this.site.theme.set(v);
    });
    this.wireLog();
  }

  protected readonly placement = signal<Placement>('bottom');
  protected readonly placements: Placement[] = [
    'top-start',
    'top',
    'top-end',
    'left',
    'auto',
    'right',
    'bottom-start',
    'bottom',
    'bottom-end',
  ];
  protected readonly name = signal('');
  protected readonly late = signal(false);
  protected readonly seen = signal(this.tour.isSeen('docs-once'));
  protected readonly log = signal<{ t: string; e: TourEvent }[]>([]);

  private wireLog(): void {
    const sub = this.tour.events$.subscribe((e) => {
      const t = new Date().toLocaleTimeString([], { hour12: false });
      this.log.update((l) => [{ t, e }, ...l].slice(0, 30));
      if (e.type === 'end') {
        this.seen.set(this.tour.isSeen('docs-once'));
        if (this.site.rtl()) this.site.rtl.set(false);
      }
    });
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());
  }

  private opts(extra: TourOptions = {}): TourOptions {
    return { theme: this.site.theme(), ...extra };
  }

  // ---------------------------------------------------------------- demos

  protected run(demo: string): void {
    switch (demo) {
      case 'quick':
        return this.tour.start(
          [
            { title: 'Welcome!', content: 'A quick look around.', placement: 'center' },
            { anchorId: 'd-search', title: 'Search', content: 'Find anything from here.' },
            {
              anchorId: 'd-create',
              title: 'Create',
              content: 'Click it to finish.',
              nextOn: 'click',
              pulse: true,
            },
          ],
          this.opts(),
        );
      case 'targets':
        this.late.set(false);
        setTimeout(() => this.late.set(true), 1000);
        return this.tour.start(
          [
            {
              target: '#d-late',
              title: 'Waited for it',
              content: 'This box appeared 1 s after the step started.',
              targetTimeout: 3000,
            },
            {
              target: '#d-nowhere',
              title: 'Missing target',
              content: 'Never rendered, so the step is centered.',
              targetTimeout: 400,
              missingTarget: 'center',
            },
          ],
          this.opts(),
        );
      case 'placement':
        return this.tour.start(
          [
            {
              anchorId: 'd-place',
              title: this.placement(),
              content: 'Pick another placement and run again.',
              placement: this.placement(),
            },
          ],
          this.opts({ showProgress: false }),
        );
      case 'interactive':
        this.name.set('');
        return this.tour.start(
          [
            {
              anchorId: 'd-name',
              title: 'Type your name',
              content: 'Next unlocks at 2 characters.',
              allowInteractions: true,
              canAdvance: () => this.name().trim().length >= 2,
            },
            {
              anchorId: 'd-agree',
              title: 'Tick the box',
              content: 'Moves on by itself (nextOn: "change").',
              nextOn: 'change',
            },
            {
              anchorId: 'd-submit',
              content: 'That’s an interactive tour.',
              beforeShow: ({ step }) => {
                step.title = `Nice, ${this.name().trim() || 'friend'}!`;
              },
            },
          ],
          this.opts(),
        );
      case 'template':
        return this.tour.start(
          [
            {
              anchorId: 'd-tpl',
              title: 'Your markup',
              content: 'Images, forms, your design system.',
            },
            {
              title: 'Centered too',
              content: 'Templates work for every kind of step.',
              placement: 'center',
            },
          ],
          this.opts({ stepDefaults: { stepTemplate: this.customTpl() as TemplateRef<never> } }),
        );
      case 'theme':
        return this.tour.start(
          [
            {
              anchorId: 'd-swatches',
              title: 'Accent',
              content: 'The tour picks up --ngx-tour-accent.',
              pulse: true,
            },
            {
              anchorId: 'd-themebtn',
              title: 'Dark mode',
              content: 'theme: "auto" follows the OS; this site forces it.',
            },
          ],
          this.opts(),
        );
      case 'rtl':
        this.site.rtl.set(true);
        return this.tour.start(
          [
            {
              anchorId: 'd-rtl-a',
              title: 'البداية',
              content: 'كل شيء ينعكس تلقائيًا.',
              placement: 'right',
            },
            {
              anchorId: 'd-rtl-b',
              title: 'النهاية',
              content: 'وأسهم لوحة المفاتيح أيضًا.',
              placement: 'right',
            },
          ],
          this.opts({
            labels: {
              next: 'التالي',
              prev: 'السابق',
              done: 'تم',
              skip: 'تخطي',
              close: 'إغلاق',
              progress: '{current} من {total}',
            },
          }),
        );
      case 'events':
        return this.tour.start(
          [
            { anchorId: 'd-log', title: 'Watch the log', content: 'Every move is an event.' },
            {
              anchorId: 'd-log',
              title: 'Typed',
              content: 'end events carry a reason.',
              placement: 'top',
            },
          ],
          this.opts({ id: 'docs-events' }),
        );
      case 'once':
        this.tour.startIfNotSeen(
          'docs-once',
          [
            {
              anchorId: 'd-once',
              title: 'Only once',
              content: 'Finish or skip, then try running it again.',
            },
          ],
          this.opts(),
        );
        return;
    }
  }

  protected resetOnce(): void {
    this.tour.reset('docs-once');
    this.seen.set(false);
  }

  protected describe(e: TourEvent): string {
    switch (e.type) {
      case 'start':
        return `${e.steps.length} steps`;
      case 'end':
        return `${e.reason} at step ${e.index + 1}`;
      default:
        return `step ${e.index + 1}`;
    }
  }

  protected range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }
}
