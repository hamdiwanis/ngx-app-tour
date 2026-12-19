import { effect, Injectable, signal } from '@angular/core';

export type Theme = 'light' | 'dark';

export interface Accent {
  light: string;
  dark: string;
}

/** Site-wide look: theme, accent and text direction. */
@Injectable({ providedIn: 'root' })
export class Site {
  /** Greens from the logo: a light-mode value and its brighter dark-mode partner. */
  readonly accents: Accent[] = [
    { light: '#628200', dark: '#84bd00' },
    { light: '#4f6b00', dark: '#9fd21c' },
    { light: '#314a00', dark: '#b8e34d' },
    { light: '#6f9400', dark: '#cdee6e' },
    { light: '#3d5a12', dark: '#e3f99c' },
  ];

  readonly theme = signal<Theme>(
    (localStorage.getItem('demo-theme') as Theme | null) ??
      (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'),
  );
  readonly accent = signal<Accent>(this.accents[0]);
  readonly rtl = signal(false);

  constructor() {
    effect(() => this.apply());
  }

  /** Switches theme with a circular reveal from the click point, where View Transitions are supported. */
  toggleTheme(event?: MouseEvent): void {
    const next: Theme = this.theme() === 'dark' ? 'light' : 'dark';
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void>; finished: Promise<void> };
    };
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!doc.startViewTransition || reduce) {
      this.theme.set(next);
      return;
    }
    const x = event?.clientX ?? innerWidth - 40;
    const y = event?.clientY ?? 30;
    const r = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const root = document.documentElement;
    root.dataset['vt'] = 'theme';
    const t = doc.startViewTransition(() => {
      this.theme.set(next);
      this.apply(); // the DOM must change inside the callback
    });
    void t.ready.then(() =>
      document.documentElement.animate(
        { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${r}px at ${x}px ${y}px)`] },
        {
          duration: 520,
          easing: 'cubic-bezier(0.65, 0, 0.35, 1)',
          pseudoElement: '::view-transition-new(root)',
        },
      ),
    );
    void t.finished.finally(() => delete root.dataset['vt']);
  }

  private apply(): void {
    const root = document.documentElement;
    const a = this.accent();
    root.dataset['theme'] = this.theme();
    root.dir = this.rtl() ? 'rtl' : 'ltr';
    root.style.setProperty('--ngx-tour-accent', a.light);
    root.style.setProperty('--ngx-tour-accent-dark', a.dark);
    root.style.setProperty('--accent', this.theme() === 'dark' ? a.dark : a.light);
    localStorage.setItem('demo-theme', this.theme());
  }
}
