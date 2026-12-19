import { NgTemplateOutlet } from '@angular/common';
import {
  afterEveryRender,
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  TemplateRef,
  untracked,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import { isEditable, prefersReducedMotion, rectOf, viewportSize } from './dom';
import { computePosition, lerpRect, padRect, Rect, spotlightPath } from './position';
import { TourService } from './tour.service';
import { TourStep, TourStepContext } from './types';

const MORPH_MS = 380;
const LEAVE_MS = 200;
const DEFAULT_PADDING = 6;
const DEFAULT_RADIUS = 8;
const DEFAULT_OFFSET = 12;

const ease = (k: number) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

/**
 * The tour UI: dimmed backdrop with a spotlight, and the step popover.
 * Created by TourService when a tour starts; not meant to be used directly.
 * @internal
 */
@Component({
  selector: 'ngx-tour-overlay',
  imports: [NgTemplateOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    class: 'ngx-tour-root',
    '[attr.data-theme]': 'tour.options().theme',
    '[attr.dir]': 'rtl() ? "rtl" : "ltr"',
    '[class.ngx-tour-hidden]': 'tour.status() === "paused" || (!view() && !leaving())',
    '[class.ngx-tour-leaving]': 'leaving()',
    '[class.ngx-tour-interactive]': 'interactive()',
  },
  template: `
    @if (!noBackdrop()) {
      <svg class="ngx-tour-backdrop" aria-hidden="true" (click)="onBackdropClick()">
        <path #mask fill-rule="evenodd" [style.fill]="step()?.backdropColor || null" />
      </svg>
    }
    @if (hasTarget() && !interactive()) {
      <div #blocker class="ngx-tour-blocker"></div>
    }
    @if (pulse()) {
      <div
        #ring
        class="ngx-tour-pulse"
        aria-hidden="true"
        [style.--ngx-tour-pulse-color]="step()?.pulseColor || step()?.rippleColor || null"
      ></div>
    }

    @if (view(); as c) {
      <div
        #popover
        class="ngx-tour-popover"
        role="dialog"
        tabindex="-1"
        [attr.aria-modal]="!interactive()"
        [attr.aria-labelledby]="titleIsText() ? id + '-title' : null"
        [attr.aria-describedby]="id + '-content'"
        [attr.aria-busy]="tour.transitioning()"
        [class]="c.step.popoverClass ?? ''"
        [class.ngx-tour-sheet]="sheet()"
        [class.ngx-tour-busy]="tour.transitioning()"
        [class.ngx-tour-nudge]="nudge()"
      >
        <div class="ngx-tour-arrow" aria-hidden="true"></div>
        @if (
          opts().showProgress && c.total > 1 && !(c.step.stepTemplate || tour.defaultTemplate())
        ) {
          <div class="ngx-tour-bar" aria-hidden="true">
            <i [style.transform]="'scaleX(' + (c.index + 1) / c.total + ')'"></i>
          </div>
        }
        <!-- Re-created per step so the new content fades in while the box glides. -->
        @for (k of [c.index]; track k) {
          <div class="ngx-tour-body">
            @if (c.step.stepTemplate || tour.defaultTemplate(); as tpl) {
              <div [id]="id + '-content'">
                <ng-container *ngTemplateOutlet="tpl; context: c" />
              </div>
            } @else {
              <header class="ngx-tour-header">
                @if (c.step.title) {
                  <h2 class="ngx-tour-title" [id]="id + '-title'">
                    @if (asTemplate(c.step.title); as t) {
                      <ng-container *ngTemplateOutlet="t; context: c" />
                    } @else {
                      {{ c.step.title }}
                    }
                  </h2>
                }
                @if (opts().showClose) {
                  <button
                    type="button"
                    class="ngx-tour-close"
                    [attr.aria-label]="opts().labels.close"
                    (click)="tour.end()"
                  >
                    <svg viewBox="0 0 16 16" aria-hidden="true">
                      <path d="M4 4l8 8M12 4l-8 8" />
                    </svg>
                  </button>
                }
              </header>

              @if (asTemplate(c.step.content); as t) {
                <div class="ngx-tour-content" [id]="id + '-content'">
                  <ng-container *ngTemplateOutlet="t; context: c" />
                </div>
              } @else if (c.step.html) {
                <div
                  class="ngx-tour-content"
                  [id]="id + '-content'"
                  [innerHTML]="c.step.content"
                ></div>
              } @else {
                <div class="ngx-tour-content" [id]="id + '-content'">{{ c.step.content }}</div>
              }

              <footer class="ngx-tour-footer">
                @if (opts().showProgress && c.total > 1) {
                  <span class="ngx-tour-progress" aria-live="polite">{{ progressText() }}</span>
                }
                <span class="ngx-tour-spacer"></span>
                @if (opts().showSkip && !c.isLast) {
                  <button
                    type="button"
                    class="ngx-tour-btn ngx-tour-btn-text"
                    (click)="tour.skip()"
                  >
                    {{ opts().labels.skip }}
                  </button>
                }
                @if (c.index > 0 && tour.hasPrev()) {
                  <button type="button" class="ngx-tour-btn" (click)="tour.prev()">
                    {{ c.step.prevBtnTitle || opts().labels.prev }}
                  </button>
                }
                <button
                  type="button"
                  class="ngx-tour-btn ngx-tour-btn-primary"
                  [class.ngx-tour-btn-done]="c.isLast"
                  [disabled]="!canAdvance()"
                  (click)="tour.next()"
                >
                  {{
                    c.isLast
                      ? c.step.endBtnTitle || opts().labels.done
                      : c.step.nextBtnTitle || opts().labels.next
                  }}
                </button>
              </footer>
            }
            @if (c.step.duration) {
              <div class="ngx-tour-timer" [style.animation-duration.ms]="c.step.duration"></div>
            }
          </div>
        }
      </div>
    }
  `,
  styleUrl: './tour-overlay.component.css',
})
export class TourOverlayComponent {
  protected readonly tour = inject<TourService<TourStep>>(TourService);
  protected readonly id = `ngx-tour-${Math.random().toString(36).slice(2, 8)}`;

  private readonly maskEl = viewChild<ElementRef<SVGPathElement>>('mask');
  private readonly blockerEl = viewChild<ElementRef<HTMLElement>>('blocker');
  private readonly ringEl = viewChild<ElementRef<HTMLElement>>('ring');
  private readonly popoverEl = viewChild<ElementRef<HTMLElement>>('popover');

  protected readonly step = this.tour.step;
  protected readonly opts = this.tour.options;
  protected readonly hasTarget = computed(() => !!this.tour.target());
  protected readonly noBackdrop = computed(() => !!this.step()?.disableBackdrop);
  protected readonly interactive = computed(() => {
    const s = this.step();
    return !!s && (!!s.allowInteractions || s.nextOn !== undefined);
  });
  protected readonly pulse = computed(() => {
    const s = this.step();
    return this.hasTarget() && !!s && !!(s.pulse ?? s.enableRippleEffect);
  });
  protected readonly rtl = computed(() => {
    this.tour.target();
    return this.tour.isRtl();
  });
  protected readonly canAdvance = computed(() => this.tour.canAdvanceByUser());
  protected readonly sheet = signal(false);
  protected readonly nudge = signal(false);

  protected readonly ctx = computed<TourStepContext | null>(() => {
    const s = this.step();
    return s && this.tour.status() === 'running'
      ? this.tour.contextFor(s, this.tour.index())
      : null;
  });
  /** Set while fading out, so the last step stays on screen after the tour has ended. */
  private readonly frozen = signal<TourStepContext | null>(null);
  protected readonly leaving = signal(false);
  protected readonly view = computed(() => this.frozen() ?? this.ctx());

  protected readonly titleIsText = computed(() => {
    const t = this.step()?.title;
    return !!t && !(t instanceof TemplateRef);
  });
  protected readonly progressText = computed(() => {
    const c = this.ctx();
    if (!c) return '';
    return this.opts()
      .labels.progress.replace('{current}', String(c.index + 1))
      .replace('{total}', String(c.total));
  });

  private hole: Rect | null = null;
  private popPos: { left: number; top: number } | null = null;
  private popFrom: { left: number; top: number } | null = null;
  private morphFrom: Rect | null = null;
  private morphStart = 0;
  private lastKey = '';
  private raf = 0;

  constructor() {
    // Start a morph whenever the step or its target changes, and move focus to the new popover.
    effect(() => {
      const index = this.tour.index();
      const target = this.tour.target();
      const busy = this.tour.transitioning();
      untracked(() => {
        if (busy) return;
        this.morphFrom = this.hole;
        this.popFrom = this.popPos;
        this.morphStart = performance.now();
        if (index >= 0 && target !== undefined) afterNextRenderFocus(this);
      });
    });

    afterNextRender(() => this.loop());
    // Also place right after Angular renders a new step, without waiting for the next frame.
    afterEveryRender({
      read: () => {
        if (this.tour.status() === 'running') this.frame();
      },
    });
    inject(DestroyRef).onDestroy(() => cancelAnimationFrame(this.raf));
  }

  /** @internal Fades the overlay out; resolves when it can be removed. */
  leave(): Promise<void> {
    this.frozen.set(this.ctx());
    this.leaving.set(true);
    cancelAnimationFrame(this.raf);
    return new Promise((r) => setTimeout(r, prefersReducedMotion() ? 0 : LEAVE_MS));
  }

  /** @internal */
  focusPopover(): void {
    // Interactive step on a form field: put the caret there, so the user can type right away.
    const target = this.tour.target();
    if (this.interactive() && target instanceof HTMLElement && isEditable(target)) {
      target.focus({ preventScroll: true });
      return;
    }
    const el = this.popoverEl()?.nativeElement;
    if (el && !el.contains(document.activeElement)) el.focus({ preventScroll: true });
  }

  protected asTemplate(v: unknown): TemplateRef<TourStepContext> | null {
    return v instanceof TemplateRef ? v : null;
  }

  protected onBackdropClick(): void {
    switch (this.opts().backdropClick) {
      case 'close':
        this.tour.end();
        break;
      case 'next':
        if (this.canAdvance()) this.tour.next();
        break;
      default:
        this.nudge.set(false);
        requestAnimationFrame(() => this.nudge.set(true));
        setTimeout(() => this.nudge.set(false), 400);
    }
  }

  /** Runs every frame while the tour is open, so the spotlight follows scrolling, resizing and layout shifts. */
  private loop = () => {
    this.raf = requestAnimationFrame(this.loop);
    if (this.tour.status() !== 'running') return;
    this.frame();
  };

  private frame(): void {
    const step = this.step();
    const target = this.tour.target();
    const vp = viewportSize();
    const pad = step?.spotlightPadding ?? DEFAULT_PADDING;

    // Spotlight
    const want: Rect | null =
      target && target.isConnected
        ? padRect(rectOf(target), pad)
        : { top: vp.height / 2, left: vp.width / 2, width: 0, height: 0 };
    const elapsed = performance.now() - this.morphStart;
    const t = prefersReducedMotion() ? 1 : Math.min(1, elapsed / MORPH_MS);
    const k = this.morphFrom ? t : 1;
    const hole = want && this.morphFrom && k < 1 ? lerpRect(this.morphFrom, want, ease(k)) : want;
    this.hole = hole;

    const radiusOpt = step?.spotlightRadius ?? DEFAULT_RADIUS;
    const radius =
      radiusOpt === 'circle' && hole
        ? Math.max(hole.width, hole.height) / 2
        : (radiusOpt as number);
    const realHole = hole && hole.width > 0 && hole.height > 0 ? hole : null;

    const key = `${vp.width}x${vp.height}|${realHole ? Object.values(realHole).map(Math.round).join(',') : '-'}|${radius}`;
    if (key !== this.lastKey) {
      this.lastKey = key;
      const mask = this.maskEl()?.nativeElement;
      mask?.setAttribute('d', spotlightPath(vp, realHole, radius));
      mask?.parentElement?.setAttribute('viewBox', `0 0 ${vp.width} ${vp.height}`);
      for (const el of [this.blockerEl()?.nativeElement, this.ringEl()?.nativeElement]) {
        if (!el) continue;
        if (!realHole) {
          el.style.display = 'none';
          continue;
        }
        el.style.display = '';
        el.style.transform = `translate(${realHole.left}px, ${realHole.top}px)`;
        el.style.width = `${realHole.width}px`;
        el.style.height = `${realHole.height}px`;
        el.style.borderRadius = `${Math.min(radius, realHole.width / 2, realHole.height / 2)}px`;
      }
    }

    // Popover
    const pop = this.popoverEl()?.nativeElement;
    if (!pop || !step) return;
    const bp = this.opts().mobileBreakpoint;
    const sheet = bp > 0 && vp.width < bp;
    if (sheet !== this.sheet()) this.sheet.set(sheet);
    if (sheet) {
      this.popPos = null;
      pop.style.transform = '';
      pop.dataset['side'] = 'sheet';
      pop.dataset['placed'] = '';
      return;
    }
    const size = { width: pop.offsetWidth, height: pop.offsetHeight };
    // Position against where the spotlight is heading, so the popover doesn't chase the morph.
    const anchorRect = target && target.isConnected ? padRect(rectOf(target), pad) : null;
    const pos = computePosition({
      target: anchorRect,
      popover: size,
      viewport: vp,
      placement: step.placement,
      offset: step.offset ?? DEFAULT_OFFSET,
      rtl: this.rtl(),
    });
    // Glide from the previous step's spot to the new one, then follow the target exactly.
    let { left, top } = pos;
    if (this.popFrom && t < 1) {
      const e = ease(t);
      left = this.popFrom.left + (left - this.popFrom.left) * e;
      top = this.popFrom.top + (top - this.popFrom.top) * e;
    }
    this.popPos = { left, top };
    pop.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
    pop.dataset['side'] = pos.side;
    pop.style.setProperty('--ngx-tour-arrow-pos', pos.arrow === null ? '' : `${pos.arrow}px`);
    pop.dataset['placed'] = '';
  }
}

function afterNextRenderFocus(cmp: TourOverlayComponent): void {
  // Two frames: one for Angular to render the new popover, one for it to be positioned.
  requestAnimationFrame(() => requestAnimationFrame(() => cmp.focusPopover()));
}
