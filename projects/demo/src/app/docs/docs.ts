import {
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  HostListener,
  inject,
  input,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import {
  Placement,
  TourAnchorDirective,
  TourEvent,
  TourOptions,
  TourService,
  TourStep,
} from 'ngx-app-tour';
import { CodeBlock } from '../shared/code-block';
import { Site } from '../shared/site';
import { GROUPS, Section, SECTIONS, sectionText } from './content';

@Component({
  selector: 'app-docs',
  imports: [RouterLink, CodeBlock, TourAnchorDirective],
  templateUrl: './docs.html',
  styleUrl: './docs.css',
})
export class Docs {
  /** Route param `:section`. */
  readonly section = input<string>('getting-started');

  protected readonly site = inject(Site);
  protected readonly tour = inject(TourService);
  private readonly router = inject(Router);

  protected readonly groups = GROUPS;
  protected readonly query = signal('');
  protected readonly menuOpen = signal(false);
  private readonly searchEl = viewChild<ElementRef<HTMLInputElement>>('search');
  private readonly customTpl = viewChild<TemplateRef<unknown>>('custom');

  private readonly index = SECTIONS.map((s) => ({ s, text: sectionText(s) }));

  protected readonly current = computed<Section>(
    () => SECTIONS.find((s) => s.id === this.section()) ?? SECTIONS[0],
  );
  protected readonly position = computed(() => SECTIONS.indexOf(this.current()));
  protected readonly prev = computed(() => SECTIONS[this.position() - 1]);
  protected readonly next = computed(() => SECTIONS[this.position() + 1]);

  protected readonly results = computed(() => {
    const q = this.query().trim().toLowerCase();
    if (!q) return SECTIONS;
    const words = q.split(/\s+/);
    return this.index.filter(({ text }) => words.every((w) => text.includes(w))).map(({ s }) => s);
  });
  protected inGroup(g: string): Section[] {
    return this.results().filter((s) => s.group === g);
  }

  // ---------------------------------------------------------------- live demo state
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

  constructor() {
    const sub = this.tour.events$.subscribe((e) => {
      const t = new Date().toLocaleTimeString([], { hour12: false });
      this.log.update((l) => [{ t, e }, ...l].slice(0, 30));
      if (e.type === 'end') {
        this.seen.set(this.tour.isSeen('docs-once'));
        if (this.site.rtl()) this.site.rtl.set(false);
      }
    });
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());

    // Close the mobile menu after navigating.
    effect(() => {
      this.section();
      this.menuOpen.set(false);
    });
  }

  @HostListener('document:keydown', ['$event'])
  protected onKey(e: KeyboardEvent): void {
    const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
    if ((e.key === 'k' && (e.metaKey || e.ctrlKey)) || (e.key === '/' && !typing)) {
      e.preventDefault();
      this.searchEl()?.nativeElement.focus();
    }
  }

  protected onSearchEnter(): void {
    const first = this.results()[0];
    if (first) {
      void this.router.navigate(['/docs', first.id]);
      this.query.set('');
    }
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
