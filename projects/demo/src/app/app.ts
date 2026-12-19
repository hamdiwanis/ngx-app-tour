import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { TourService } from 'ngx-app-tour';
import { Site } from './shared/site';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="topbar-inner">
        <a class="brand" routerLink="/">
          <img src="logo.png" alt="" width="28" height="28" />
          <span>ngx-app-tour</span>
          <span class="chip">v2</span>
        </a>
        <nav class="links">
          <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }"
            >Home</a
          >
          <a routerLink="/docs" routerLinkActive="active">Docs</a>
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

    <router-outlet />

    <footer class="footer muted small">
      MIT · Built by <a href="https://github.com/hamdiwanis">Hamdi Wanis</a> ·
      <a href="https://github.com/hamdiwanis/ngx-app-tour/issues">Report an issue</a>
    </footer>

    <div class="status-pill" [class.on]="tour.isActive()" aria-live="polite">
      <i></i> tour: {{ status() }}
    </div>
  `,
})
export class App {
  protected readonly site = inject(Site);
  protected readonly tour = inject(TourService);
  protected readonly status = computed(() => {
    const s = this.tour.status();
    if (s === 'idle') return 'idle';
    const i = this.tour.index();
    return i < 0 ? 'starting…' : `${s} · step ${i + 1}/${this.tour.total()}`;
  });
}
