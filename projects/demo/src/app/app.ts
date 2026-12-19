import {
  Component,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  TemplateRef,
  viewChild,
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { TourAnchorDirective, TourEvent, TourService, TourStep } from 'ngx-app-tour';
import { SNIPPETS } from './snippets';

type Theme = 'light' | 'dark';

@Component({
  selector: 'app-root',
  imports: [TourAnchorDirective, NgTemplateOutlet],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly tour = inject(TourService);
  protected readonly snippets = SNIPPETS;

  protected readonly theme = signal<Theme>(
    matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light',
  );
  protected readonly rtl = signal(false);
  /** Greens from the logo: light-mode value and its brighter dark-mode partner. */
  protected readonly accents = [
    { light: '#628200', dark: '#84bd00' },
    { light: '#4f6b00', dark: '#9fd21c' },
    { light: '#314a00', dark: '#b8e34d' },
    { light: '#6f9400', dark: '#cdee6e' },
    { light: '#3d5a12', dark: '#e3f99c' },
  ];
  protected readonly accent = signal(this.accents[0]);

  protected readonly name = signal('');
  protected readonly lateCard = signal(false);
  protected readonly log = signal<{ t: string; e: TourEvent }[]>([]);
  protected readonly copied = signal<string | null>(null);
  protected readonly seen = signal(this.tour.isSeen('welcome'));

  private readonly customTpl = viewChild.required<TemplateRef<unknown>>('custom');

  protected readonly status = computed(() => {
    const s = this.tour.status();
    if (s === 'idle') return 'idle';
    return `${s} · step ${this.tour.index() + 1}/${this.tour.total()}`;
  });

  constructor() {
    effect(() => {
      const root = document.documentElement;
      root.dataset['theme'] = this.theme();
      root.dir = this.rtl() ? 'rtl' : 'ltr';
      const a = this.accent();
      root.style.setProperty('--ngx-tour-accent', a.light);
      root.style.setProperty('--ngx-tour-accent-dark', a.dark);
      root.style.setProperty('--accent', this.theme() === 'dark' ? a.dark : a.light);
    });

    const sub = this.tour.events$.subscribe((e) => {
      const t = new Date().toLocaleTimeString([], { hour12: false });
      this.log.update((l) => [{ t, e }, ...l].slice(0, 40));
      if (e.type === 'end') this.seen.set(this.tour.isSeen('welcome'));
    });
    inject(DestroyRef).onDestroy(() => sub.unsubscribe());

    // First visit: offer the tour once.
    setTimeout(
      () => this.tour.startIfNotSeen('welcome', this.welcomeSteps(), this.tourOptions()),
      600,
    );
  }

  // ---------------------------------------------------------------- tours

  private tourOptions() {
    return { theme: this.theme() };
  }

  private welcomeSteps(): TourStep[] {
    return [
      {
        title: 'Welcome to ngx-app-tour 👋',
        content:
          'A 30-second tour of this demo. Use the buttons, or <kbd>←</kbd> <kbd>→</kbd> and <kbd>Esc</kbd>.',
        html: true,
        placement: 'center',
      },
      {
        anchorId: 'nav',
        title: 'Navigation',
        content:
          'Steps point at any element marked with tourAnchor. The spotlight morphs from one to the next.',
        placement: 'right-start',
      },
      {
        anchorId: 'search',
        title: 'Search',
        content: 'Placements flip and shift automatically so the popover always stays on screen.',
        placement: 'bottom',
        pulse: true,
      },
      {
        anchorId: 'stats',
        title: 'Live numbers',
        content: 'Big targets work too. Resize the window: the spotlight follows.',
        placement: 'bottom',
        spotlightRadius: 16,
      },
      {
        anchorId: 'chart',
        title: 'Scroll into view',
        content: 'Targets below the fold are scrolled to smoothly before the step shows.',
        placement: 'top',
      },
      {
        anchorId: 'new-report',
        title: 'Your turn',
        content:
          'Click “New report” to finish. Steps can wait for a click, a key press or any DOM event.',
        placement: 'left',
        nextOn: 'click',
        pulse: true,
      },
      {
        title: 'That’s it 🎉',
        content: 'Below are more examples you can run, each with its code.',
        placement: 'center',
      },
    ];
  }

  protected startWelcome(): void {
    this.tour.start(this.welcomeSteps(), { id: 'welcome', ...this.tourOptions() });
  }

  protected resetWelcome(): void {
    this.tour.reset('welcome');
    this.seen.set(false);
  }

  protected runInteractive(): void {
    this.name.set('');
    this.tour.start(
      [
        {
          anchorId: 'name',
          title: 'Type your name',
          content: 'Next unlocks when the field has 2+ characters (canAdvance reads a signal).',
          allowInteractions: true,
          canAdvance: () => this.name().trim().length >= 2,
          placement: 'bottom-start',
        },
        {
          anchorId: 'agree',
          title: 'Tick the box',
          content: 'This step moves on by itself when the checkbox changes (nextOn: "change").',
          nextOn: 'change',
          placement: 'right',
        },
        {
          anchorId: 'submit',
          content: 'Done. Interactive steps make onboarding feel like doing, not reading.',
          placement: 'top',
          // Hooks run right before the step shows: load data, open a menu, or tweak the step.
          beforeShow: ({ step }) => {
            step.title = `Nice to meet you, ${this.name().trim() || 'friend'}`;
          },
        },
      ],
      this.tourOptions(),
    );
  }

  protected runCustom(): void {
    this.tour.start(
      [
        {
          anchorId: 'ex-custom',
          title: 'Your markup',
          content: 'Any template: images, forms, your design system.',
        },
        { anchorId: 'stats', title: 'Same template', content: 'Steps share it via stepDefaults.' },
      ],
      {
        stepDefaults: { stepTemplate: this.customTpl() as TemplateRef<never>, placement: 'bottom' },
        ...this.tourOptions(),
      },
    );
  }

  protected runAuto(): void {
    this.tour.start(
      [
        { anchorId: 'stat-0', content: 'Revenue', duration: 1800, placement: 'bottom' },
        { anchorId: 'stat-1', content: 'Users', duration: 1800, placement: 'bottom' },
        { anchorId: 'stat-2', content: 'Conversion', duration: 1800, placement: 'bottom' },
        { anchorId: 'stat-3', content: 'Churn', duration: 1800, placement: 'bottom' },
      ],
      { showSkip: false, showProgress: true, backdropClick: 'close', ...this.tourOptions() },
    );
  }

  protected runDynamic(): void {
    this.lateCard.set(false);
    setTimeout(() => this.lateCard.set(true), 1200);
    this.tour.start(
      [
        {
          target: '#late-card',
          title: 'Waited for it',
          content:
            'This card was added 1.2 s after the step started. Targets can be CSS selectors, elements or functions.',
          placement: 'top',
          targetTimeout: 4000,
        },
        {
          target: '#does-not-exist',
          title: 'Missing target',
          content: 'This target never appears, so the step falls back to the center of the screen.',
          targetTimeout: 500,
          missingTarget: 'center',
        },
      ],
      this.tourOptions(),
    );
  }

  protected runRtl(): void {
    this.rtl.set(true);
    this.tour.start(
      [
        {
          anchorId: 'nav',
          title: 'القائمة',
          content: 'كل شيء ينعكس تلقائيًا في الاتجاه من اليمين إلى اليسار.',
          placement: 'right',
        },
        {
          anchorId: 'search',
          title: 'البحث',
          content: 'وأسهم لوحة المفاتيح أيضًا.',
          placement: 'bottom-start',
        },
      ],
      {
        labels: {
          next: 'التالي',
          prev: 'السابق',
          done: 'تم',
          skip: 'تخطي',
          close: 'إغلاق',
          progress: '{current} من {total}',
        },
        ...this.tourOptions(),
      },
    );
    const sub = this.tour.events$.subscribe((e) => {
      if (e.type === 'end') {
        this.rtl.set(false);
        sub.unsubscribe();
      }
    });
  }

  // ---------------------------------------------------------------- ui

  protected toggleTheme(): void {
    this.theme.update((t) => (t === 'dark' ? 'light' : 'dark'));
  }

  protected async copy(id: string, text: string): Promise<void> {
    await navigator.clipboard?.writeText(text);
    this.copied.set(id);
    setTimeout(() => this.copied.set(null), 1200);
  }

  protected describe(e: TourEvent): string {
    switch (e.type) {
      case 'start':
        return `${e.steps.length} steps`;
      case 'end':
        return `${e.reason} at step ${e.index + 1}`;
      default:
        return `step ${e.index + 1}${e.step.title && typeof e.step.title === 'string' ? ' · ' + e.step.title : ''}`;
    }
  }

  protected range(n: number): number[] {
    return Array.from({ length: n }, (_, i) => i);
  }

  protected readonly bars = [42, 58, 51, 74, 66, 88, 79, 95, 83, 101, 97, 118];
  protected readonly stats = [
    { label: 'Revenue', value: '$48.2k', delta: '+12.4%' },
    { label: 'Active users', value: '3,914', delta: '+5.1%' },
    { label: 'Conversion', value: '4.6%', delta: '+0.8%' },
    { label: 'Churn', value: '1.9%', delta: '−0.3%' },
  ];
}
