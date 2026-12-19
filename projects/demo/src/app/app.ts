import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { filter, map } from 'rxjs';
import { RouterLink, RouterOutlet } from '@angular/router';
import { TourService } from 'ngx-app-tour';
import { Site } from './shared/site';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  template: `
    @if (!embedded()) {
      <header class="topbar">
        <div class="topbar-inner">
          <a class="brand" routerLink="/">
            <img src="logo.png" alt="" width="28" height="28" />
            <span>ngx-app-tour</span>
            <span class="chip">v2</span>
          </a>
          <nav class="links">
            <a href="https://hamdiwanis.github.io/ngx-app-tour/">Docs</a>
            <a class="active" routerLink="/">Playground</a>
            <a href="https://github.com/hamdiwanis/ngx-app-tour">GitHub</a>
            <a href="https://www.npmjs.com/package/ngx-app-tour">npm</a>
            <button
              class="icon-btn theme-btn"
              type="button"
              (click)="site.toggleTheme($event)"
              [attr.aria-label]="
                site.theme() === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'
              "
            >
              <span class="sun" aria-hidden="true">☀︎</span>
              <span class="moon" aria-hidden="true">☾</span>
            </button>
          </nav>
        </div>
      </header>
    }

    <router-outlet />

    @if (!embedded()) {
      <footer class="footer muted small">
        MIT · Built by <a href="https://github.com/hamdiwanis">Hamdi Wanis</a> ·
        <a href="https://github.com/hamdiwanis/ngx-app-tour/issues">Report an issue</a>
      </footer>

      <div class="status-pill" [class.on]="tour.isActive()" aria-live="polite">
        <i></i> tour: {{ status() }}
      </div>
    }
  `,
})
export class App {
  protected readonly site = inject(Site);
  protected readonly tour = inject(TourService);
  /** Embed pages are iframed by the docs site: no header, footer or status. */
  protected readonly embedded = toSignal(
    inject(Router).events.pipe(
      filter((e) => e instanceof NavigationEnd),
      map((e) => e.urlAfterRedirects.startsWith('/embed/')),
    ),
    { initialValue: location.hash.startsWith('#/embed/') },
  );
  protected readonly status = computed(() => {
    const s = this.tour.status();
    if (s === 'idle') return 'idle';
    const i = this.tour.index();
    return i < 0 ? 'starting…' : `${s} · step ${i + 1}/${this.tour.total()}`;
  });
}
