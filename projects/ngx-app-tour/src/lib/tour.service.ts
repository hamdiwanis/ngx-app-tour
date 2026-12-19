import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  ApplicationRef,
  ComponentRef,
  computed,
  createComponent,
  EnvironmentInjector,
  inject,
  Injectable,
  isDevMode,
  OnDestroy,
  PLATFORM_ID,
  signal,
  TemplateRef,
} from '@angular/core';
import { Router } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { filter, map } from 'rxjs/operators';
import { ResolvedTourOptions, resolveOptions, TOUR_CONFIG, TOUR_STORAGE } from './config';
import {
  documentIsRtl,
  isEditable,
  prefersReducedMotion,
  scrollIntoViewIfNeeded,
  waitForElement,
} from './dom';
import { TourOverlayComponent } from './tour-overlay.component';
import {
  TourControls,
  TourEndReason,
  TourEvent,
  TourOptions,
  TourStatus,
  TourStep,
  TourStepContext,
} from './types';

/** Status values from ngx-app-tour 1.x. */
export enum TourState {
  OFF,
  ON,
  PAUSED,
}

export interface StartOptions extends TourOptions {
  /** Step id or index to start at. */
  at?: string | number;
}

const STORAGE_PREFIX = 'ngx-app-tour:';
const DEFAULT_TARGET_TIMEOUT = 3000;

/**
 * Runs tours. One tour runs at a time.
 *
 * ```ts
 * tour.start([{ anchorId: 'search', title: 'Search', content: 'Find anything here.' }], { id: 'welcome' });
 * ```
 */
@Injectable({ providedIn: 'root' })
export class TourService<S extends TourStep = TourStep> implements TourControls, OnDestroy {
  private readonly doc = inject(DOCUMENT);
  private readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly appRef = inject(ApplicationRef);
  private readonly injector = inject(EnvironmentInjector);
  private readonly router = inject(Router, { optional: true });
  private readonly storage = inject(TOUR_STORAGE);
  private readonly appConfig = inject(TOUR_CONFIG);

  private readonly _status = signal<TourStatus>('idle');
  private readonly _steps = signal<readonly S[]>([]);
  private readonly _index = signal(-1);
  private readonly _target = signal<Element | null>(null);
  private readonly _options = signal<ResolvedTourOptions>(resolveOptions(this.appConfig));
  private readonly _transitioning = signal(false);
  private readonly _defaultTemplate = signal<TemplateRef<TourStepContext> | null>(null);
  private readonly events = new Subject<TourEvent<S>>();

  /** `'idle' | 'running' | 'paused'` */
  readonly status = this._status.asReadonly();
  /** Steps of the current tour, with defaults applied. */
  readonly steps = this._steps.asReadonly();
  /** Index of the shown step, -1 when none. */
  readonly index = this._index.asReadonly();
  /** The shown step, or null. */
  readonly step = computed(() => this._steps()[this._index()] ?? null);
  readonly total = computed(() => this._steps().length);
  /** The highlighted element, or null for a centered step. */
  readonly target = this._target.asReadonly();
  /** Options of the running tour. */
  readonly options = this._options.asReadonly();
  /** True while moving between steps (navigating, waiting for a target, scrolling). */
  readonly transitioning = this._transitioning.asReadonly();
  readonly isActive = computed(() => this._status() !== 'idle');
  /** @internal Template set by `*tourStepTemplate`. */
  readonly defaultTemplate = this._defaultTemplate.asReadonly();

  /** Every tour event. */
  readonly events$: Observable<TourEvent<S>> = this.events.asObservable();

  private readonly anchors = new Map<string, Element[]>();
  private readonly tours = new Map<string, { steps: readonly S[]; options?: TourOptions }>();
  private overlayRef: ComponentRef<TourOverlayComponent> | null = null;
  private leavingRef: ComponentRef<TourOverlayComponent> | null = null;
  private transition = 0;
  /** Index being moved to while `transitioning`, so quick Next/Back presses chain from it. */
  private pending = -1;
  private abort: AbortController | null = null;
  private stepCleanup: (() => void)[] = [];
  private tourCleanup: (() => void)[] = [];
  private focusBefore: HTMLElement | null = null;

  // ---------------------------------------------------------------- tours

  /** Registers a tour so it can be started by id. */
  define(id: string, steps: readonly S[], options: TourOptions = {}): void {
    this.tours.set(id, { steps, options: { ...options, id } });
  }

  /**
   * Starts a tour: a list of steps, the id of a tour registered with `define()`,
   * or (no arguments) the steps passed to `initialize()`.
   */
  start(stepsOrId?: readonly S[] | string, options: StartOptions = {}): void {
    if (!this.isBrowser) return;
    let steps: readonly S[];
    let opts: TourOptions = options;
    if (typeof stepsOrId === 'string') {
      const tour = this.tours.get(stepsOrId);
      if (!tour) {
        this.warn(`No tour defined with id "${stepsOrId}".`);
        return;
      }
      steps = tour.steps;
      opts = { ...tour.options, ...options };
    } else {
      steps = stepsOrId ?? this._steps();
      opts = { ...this.legacyOptions, ...options };
    }
    if (!steps.length) {
      this.warn('Cannot start a tour without steps.');
      return;
    }

    if (this._status() !== 'idle') this.finish('closed', false);

    const resolved = resolveOptions(this.appConfig, opts);
    this._options.set(resolved);
    this._steps.set(steps.map((s) => ({ ...resolved.stepDefaults, ...s }) as S));
    this._status.set('running');
    this.focusBefore =
      this.doc.activeElement instanceof HTMLElement ? this.doc.activeElement : null;
    this.mountOverlay();
    this.listenKeyboard();
    this.emit({ type: 'start', tourId: resolved.id, steps: this._steps() });

    const at = options.at !== undefined ? this.resolveIndex(options.at) : 0;
    void this.show(at < 0 ? 0 : at, 1);
  }

  /** Starts the tour unless it was completed or skipped before (see `persist`). Returns whether it started. */
  startIfNotSeen(id: string, steps?: readonly S[], options: StartOptions = {}): boolean {
    if (this.isSeen(id)) return false;
    if (steps) this.start(steps, { ...options, id });
    else this.start(id, options);
    return this._status() !== 'idle';
  }

  /** True if the tour with this id was completed or skipped. */
  isSeen(id: string): boolean {
    return this.storage.get(STORAGE_PREFIX + id) !== null;
  }

  /** Forgets that the tour was seen, so `startIfNotSeen` runs it again. */
  reset(id: string): void {
    this.storage.remove(STORAGE_PREFIX + id);
  }

  // ---------------------------------------------------------------- navigation

  next(): void {
    if (this._status() !== 'running') return;
    const i = this.nextIndex();
    if (i === null) this.finish('completed');
    else void this.show(i, 1);
  }

  prev(): void {
    if (this._status() !== 'running') return;
    const i = this.prevIndex();
    if (i !== null) void this.show(i, -1);
  }

  goTo(step: string | number): void {
    if (this._status() === 'idle') return;
    const i = this.resolveIndex(step);
    if (i < 0) {
      this.warn(`No step "${step}".`);
      return;
    }
    this._status.set('running');
    void this.show(i, i >= this._index() ? 1 : -1);
  }

  hasNext(): boolean {
    return this.nextIndex() !== null;
  }

  hasPrev(): boolean {
    return this.prevIndex() !== null;
  }

  /** Ends the tour as closed (Escape, ×, or your own code). */
  end(): void {
    this.finish('closed');
  }

  /** Ends the tour as skipped, and remembers it as seen. */
  skip(): void {
    this.finish('skipped');
  }

  /** Hides the tour but keeps its place; `resume()` shows the same step again. */
  pause(): void {
    if (this._status() !== 'running') return;
    this.cancelTransition();
    this.cleanupStep();
    this._status.set('paused');
    const step = this.step();
    if (step) this.emit({ type: 'pause', tourId: this._options().id, step, index: this._index() });
  }

  resume(): void {
    if (this._status() !== 'paused') return;
    this._status.set('running');
    const step = this.step();
    if (step) this.emit({ type: 'resume', tourId: this._options().id, step, index: this._index() });
    void this.show(Math.max(0, this._index()), 1);
  }

  /** Pauses/resumes, or (with `pause = false`) ends/starts. */
  toggle(pause = false): void {
    if (pause) this._status() === 'paused' ? this.resume() : this.pause();
    else this._status() === 'idle' ? this.start() : this.end();
  }

  // ---------------------------------------------------------------- anchors & templates

  /** @internal Called by `tourAnchor`. */
  register(id: string, el: Element): void {
    const list = this.anchors.get(id) ?? [];
    if (list.length && isDevMode()) {
      console.warn(
        `[ngx-app-tour] tourAnchor "${id}" is used more than once; the latest one wins.`,
      );
    }
    list.push(el);
    this.anchors.set(id, list);
  }

  /** @internal */
  unregister(id: string, el: Element): void {
    const list = this.anchors.get(id)?.filter((e) => e !== el) ?? [];
    if (list.length) this.anchors.set(id, list);
    else this.anchors.delete(id);
  }

  /** @internal Called by `*tourStepTemplate`. */
  setDefaultTemplate(tpl: TemplateRef<TourStepContext> | null): void {
    this._defaultTemplate.set(tpl);
  }

  /** @internal Context for templates and hooks. */
  contextFor(step: S, index = this._index()): TourStepContext<S> {
    const total = this._steps().length;
    return {
      $implicit: step,
      step,
      index,
      total,
      isFirst: index === 0,
      isLast: index === total - 1 || (this._index() === index && !this.hasNext()),
      target: this._target(),
      tour: this,
    };
  }

  /** True for right-to-left layouts. */
  isRtl(): boolean {
    const dir = this._options().direction;
    if (dir !== 'auto') return dir === 'rtl';
    return this.isBrowser && documentIsRtl(this._target());
  }

  ngOnDestroy(): void {
    if (this._status() !== 'idle') this.finish('closed', false);
  }

  // ---------------------------------------------------------------- 1.x compatibility

  private legacyOptions: TourOptions = {};

  /** @deprecated Use `start(steps, { stepDefaults })`. */
  initialize(steps: S[], stepDefaults?: Partial<S>): void {
    this._steps.set(steps);
    this.legacyOptions = stepDefaults ? { stepDefaults } : {};
  }

  /** @deprecated Use `start(steps, { at })` or `goTo()`. */
  startAt(step: string | number): void {
    this.start(undefined, { at: step });
  }

  /** @deprecated Use the `step` signal. */
  get currentStep(): S | undefined {
    return this.step() ?? undefined;
  }

  /** @deprecated Use the `status` signal. */
  getStatus(): TourState {
    return { idle: TourState.OFF, running: TourState.ON, paused: TourState.PAUSED }[this._status()];
  }

  /** @deprecated Filter `events$`. */
  readonly stepShow$ = this.on('show');
  /** @deprecated Filter `events$`. */
  readonly stepHide$ = this.on('hide');
  /** @deprecated Filter `events$`. */
  readonly end$ = this.events$.pipe(filter((e) => e.type === 'end'));

  private on(type: 'show' | 'hide'): Observable<S> {
    return this.events$.pipe(
      filter((e): e is Extract<TourEvent<S>, { type: 'show' | 'hide' }> => e.type === type),
      map((e) => e.step),
    );
  }

  // ---------------------------------------------------------------- internals

  private async show(index: number, direction: 1 | -1): Promise<void> {
    const token = ++this.transition;
    this.abort?.abort();
    const abort = (this.abort = new AbortController());
    const stale = () => token !== this.transition || this._status() !== 'running';

    this.cleanupStep();
    this._transitioning.set(true);
    this.pending = index;

    const step = this._steps()[index];
    if (!step) {
      this.finish('completed');
      return;
    }

    try {
      if (step.route !== undefined) {
        if (!this.router) {
          this.warn('A step has `route`, but no Router is provided.');
        } else {
          const ok =
            typeof step.route === 'string'
              ? await this.router.navigateByUrl(step.route)
              : await this.router.navigate([...step.route]);
          if (stale()) return;
          if (ok === false) {
            this.finish('error');
            return;
          }
        }
      }

      if (step.beforeShow) {
        const result = await step.beforeShow(this.contextFor(step, index));
        if (stale()) return;
        if (result === false) {
          this.moveOn(index, direction);
          return;
        }
      }

      let target: Element | null = null;
      if (step.anchorId !== undefined || step.target !== undefined) {
        target = await waitForElement(
          () => this.findTarget(step),
          step.targetTimeout ?? DEFAULT_TARGET_TIMEOUT,
          abort.signal,
        );
        if (stale()) return;
        if (!target) {
          this.emit({ type: 'missingTarget', tourId: this._options().id, step, index });
          const behavior = step.missingTarget ?? 'skip';
          this.warn(
            `Target for step ${step.id ?? index} (${step.anchorId ?? String(step.target)}) not found; ${behavior}.`,
          );
          if (behavior === 'end') {
            this.finish('error');
            return;
          }
          if (behavior === 'skip') {
            this.moveOn(index, direction);
            return;
          }
        }
      }

      if (target && !step.preventScrolling) {
        await scrollIntoViewIfNeeded(target, !prefersReducedMotion(), this.sheetInset());
        if (stale()) return;
      }

      this._target.set(target);
      this._index.set(index);
      this.pending = -1;
      this._transitioning.set(false);
      this.bindStep(step, target);
      this.emit({ type: 'show', tourId: this._options().id, step, index });
      step.onShow?.(this.contextFor(step, index));
    } catch (err) {
      if (stale()) return;
      console.error('[ngx-app-tour] Step failed:', err);
      this.finish('error');
    }
  }

  /** Skips past `index` in the direction of travel. */
  private moveOn(index: number, direction: 1 | -1): void {
    const i = index + direction;
    if (i < 0 || i >= this._steps().length) {
      if (direction === 1) this.finish('completed');
      else this.finish('closed');
    } else {
      void this.show(i, direction);
    }
  }

  private bindStep(step: S, target: Element | null): void {
    const events = step.nextOn === undefined ? [] : [step.nextOn].flat();
    if (target) {
      for (const type of events) {
        const handler = () => {
          // Let the click/keyup reach the app before the tour moves.
          setTimeout(() => this.next());
        };
        target.addEventListener(type, handler, { once: true });
        this.stepCleanup.push(() => target.removeEventListener(type, handler));
      }
    }
    if (step.duration && step.duration > 0) {
      const timer = setTimeout(() => this.next(), step.duration);
      this.stepCleanup.push(() => clearTimeout(timer));
    }
  }

  private cleanupStep(): void {
    const step = this.step();
    for (const fn of this.stepCleanup.splice(0)) fn();
    if (step && this._index() >= 0 && !this._transitioning()) {
      step.onHide?.(this.contextFor(step));
      this.emit({ type: 'hide', tourId: this._options().id, step, index: this._index() });
    }
  }

  private finish(reason: TourEndReason, restoreFocus = true): void {
    if (this._status() === 'idle') return;
    this.cancelTransition();
    this.cleanupStep();
    const step = this.step() ?? undefined;
    const index = this._index();
    const opts = this._options();

    for (const fn of this.tourCleanup.splice(0)) fn();
    this.unmountOverlay();
    this._status.set('idle');
    this._index.set(-1);
    this._target.set(null);
    this._transitioning.set(false);

    if (opts.id && opts.persist && (reason === 'completed' || reason === 'skipped')) {
      this.storage.set(
        STORAGE_PREFIX + opts.id,
        JSON.stringify({ reason, at: new Date().toISOString() }),
      );
    }
    if (restoreFocus && opts.restoreFocus && this.focusBefore?.isConnected) {
      this.focusBefore.focus({ preventScroll: true });
    }
    this.focusBefore = null;
    this.emit({ type: 'end', tourId: opts.id, reason, step, index });
  }

  private cancelTransition(): void {
    this.transition++;
    this.pending = -1;
    this.abort?.abort();
    this.abort = null;
  }

  /** The step navigation is relative to: the one being moved to, else the shown one. */
  private base(): number {
    return this.pending >= 0 ? this.pending : this._index();
  }

  private nextIndex(): number | null {
    const step = this._steps()[this.base()];
    if (!step) return null;
    const i = step.nextStep !== undefined ? this.resolveIndex(step.nextStep) : this.base() + 1;
    return i >= 0 && i < this._steps().length ? i : null;
  }

  private prevIndex(): number | null {
    const step = this._steps()[this.base()];
    if (!step) return null;
    const i = step.prevStep !== undefined ? this.resolveIndex(step.prevStep) : this.base() - 1;
    return i >= 0 && i < this._steps().length ? i : null;
  }

  private resolveIndex(ref: string | number): number {
    if (typeof ref === 'number') return ref >= 0 && ref < this._steps().length ? ref : -1;
    return this._steps().findIndex(
      (s) => s.id === ref || (s as { stepId?: string }).stepId === ref,
    );
  }

  private findTarget(step: S): Element | null {
    if (step.anchorId !== undefined) {
      const list = this.anchors.get(step.anchorId);
      return list?.[list.length - 1] ?? null;
    }
    const t = step.target;
    if (typeof t === 'string') return this.doc.querySelector(t);
    if (typeof t === 'function') return t() ?? null;
    return t ?? null;
  }

  private mountOverlay(): void {
    if (this.overlayRef) return;
    // A new tour while the last one is still fading out: drop the old overlay now.
    if (this.leavingRef) this.destroyOverlay(this.leavingRef);
    const ref = createComponent(TourOverlayComponent, { environmentInjector: this.injector });
    this.appRef.attachView(ref.hostView);
    this.doc.body.appendChild(ref.location.nativeElement);
    this.overlayRef = ref;
  }

  private unmountOverlay(): void {
    const ref = this.overlayRef;
    if (!ref) return;
    this.overlayRef = null;
    this.leavingRef = ref;
    void ref.instance.leave().then(() => this.destroyOverlay(ref));
  }

  private destroyOverlay(ref: ComponentRef<TourOverlayComponent>): void {
    if (ref.hostView.destroyed) return;
    this.appRef.detachView(ref.hostView);
    ref.destroy();
    if (this.leavingRef === ref) this.leavingRef = null;
  }

  private listenKeyboard(): void {
    const onKey = (e: KeyboardEvent) => {
      if (!this._options().keyboard || this._status() !== 'running' || e.defaultPrevented) return;
      if (e.altKey || e.ctrlKey || e.metaKey || isEditable(e.target)) return;
      const rtl = this.isRtl();
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const back = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === 'Escape') {
        e.preventDefault();
        this.end();
      } else if (e.key === forward && this.canAdvanceByUser()) {
        e.preventDefault();
        this.next();
      } else if (e.key === back && this.hasPrev()) {
        e.preventDefault();
        this.prev();
      }
    };
    this.doc.addEventListener('keydown', onKey);
    this.tourCleanup.push(() => this.doc.removeEventListener('keydown', onKey));
  }

  /** Height reserved for the mobile bottom sheet, when it is in use. */
  private sheetInset(): number {
    const bp = this._options().mobileBreakpoint;
    const w = this.doc.documentElement.clientWidth;
    return bp > 0 && w < bp ? Math.round(this.doc.documentElement.clientHeight * 0.45) : 0;
  }

  /** @internal Whether Next (button or arrow key) is allowed right now. */
  canAdvanceByUser(): boolean {
    if (this._transitioning()) {
      // Allow chaining past a step that is still loading, unless it needs the user to act.
      const coming = this._steps()[this.base()];
      return !!coming && coming.nextOn === undefined && !coming.canAdvance;
    }
    const step = this.step();
    if (!step) return false;
    if (step.nextOn !== undefined && this._target()) return false;
    if (step.canAdvance && !step.canAdvance(this.contextFor(step))) return false;
    return true;
  }

  private emit(e: TourEvent<S>): void {
    this.events.next(e);
  }

  private warn(msg: string): void {
    if (isDevMode()) console.warn('[ngx-app-tour] ' + msg);
  }
}
