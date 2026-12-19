import type { TemplateRef } from '@angular/core';

/** Side of the target the popover sits on, optionally aligned to the start or end of that side. */
export type Side = 'top' | 'bottom' | 'left' | 'right';
export type Alignment = 'start' | 'end';
export type Placement = Side | `${Side}-${Alignment}` | 'auto' | 'center';

/** Placement names from ngx-app-tour 1.x, still accepted. */
export type LegacyPlacement =
  | 'topLeft'
  | 'topRight'
  | 'leftTop'
  | 'leftBottom'
  | 'rightTop'
  | 'rightBottom'
  | 'bottomLeft'
  | 'bottomRight';

/** Anything that can identify the element a step points at. */
export type TourTarget = string | Element | (() => Element | null | undefined);

/** What to do when a step's target can't be found within `targetTimeout`. */
export type MissingTargetBehavior = 'skip' | 'center' | 'end';

/** What a click on the dimmed area does. */
export type BackdropClickBehavior = 'none' | 'next' | 'close';

export type TourStatus = 'idle' | 'running' | 'paused';

/** Why a tour ended. */
export type TourEndReason = 'completed' | 'skipped' | 'closed' | 'error';

export interface TourStep {
  /** Optional id, so other steps or `goTo()` can refer to it. */
  id?: string;
  /** `tourAnchor` id of the element to highlight. */
  anchorId?: string;
  /** CSS selector, element, or function returning the element to highlight. Used when `anchorId` is not set. */
  target?: TourTarget;

  title?: string | TemplateRef<TourStepContext>;
  /** Text, sanitized HTML, or a template. */
  content?: string | TemplateRef<TourStepContext>;
  /** Treat `content` as HTML (Angular-sanitized). */
  html?: boolean;
  /** Template that replaces the whole popover body for this step. */
  stepTemplate?: TemplateRef<TourStepContext>;

  placement?: Placement | LegacyPlacement;
  /** Distance between target and popover, in px. */
  offset?: number;
  /** Extra class(es) on the popover. */
  popoverClass?: string;

  /** Router URL (string) or commands (array) to navigate to before showing. Needs `@angular/router`. */
  route?: string | readonly unknown[];

  /** Step id or index to go to on Next / Back, instead of the following / preceding step. */
  nextStep?: string | number;
  prevStep?: string | number;

  /** Don't dim the page for this step. */
  disableBackdrop?: boolean;
  backdropColor?: string;
  /** Space around the target inside the spotlight, px. */
  spotlightPadding?: number;
  /** Corner radius of the spotlight, px, or `'circle'`. */
  spotlightRadius?: number | 'circle';
  /** Animated ring around the spotlight. */
  pulse?: boolean;
  pulseColor?: string;

  /** Let the user click and type in the highlighted element. */
  allowInteractions?: boolean;
  /** DOM event(s) on the target that move the tour forward (e.g. `'click'`). Implies `allowInteractions`. */
  nextOn?: string | readonly string[];
  /** Next stays disabled while this returns false. Read signals in it to make it reactive. */
  canAdvance?: (ctx: TourStepContext) => boolean;
  /** Move on automatically after this many ms. */
  duration?: number;

  /** Don't scroll the target into view. */
  preventScrolling?: boolean;
  /** How long to wait for the target to appear, ms. */
  targetTimeout?: number;
  missingTarget?: MissingTargetBehavior;

  /** Runs before the step shows. Return `false` to skip the step. */
  beforeShow?: (ctx: TourStepContext) => void | boolean | Promise<void | boolean>;
  /** Runs after the step is shown. */
  onShow?: (ctx: TourStepContext) => void;
  /** Runs when the step is hidden. */
  onHide?: (ctx: TourStepContext) => void;

  /** Per-step label overrides. */
  prevBtnTitle?: string;
  nextBtnTitle?: string;
  endBtnTitle?: string;

  /** Free-form data for custom templates. */
  data?: unknown;

  /** @deprecated Use `id`. */
  stepId?: string;
  /** @deprecated Use `pulse`. */
  enableRippleEffect?: boolean;
  /** @deprecated Use `pulseColor`. */
  rippleColor?: string;
}

/** Context given to templates and hooks. */
export interface TourStepContext<S extends TourStep = TourStep> {
  $implicit: S;
  step: S;
  index: number;
  total: number;
  isFirst: boolean;
  isLast: boolean;
  /** The highlighted element, if any. */
  target: Element | null;
  tour: TourControls;
}

/** The subset of TourService a template needs. */
export interface TourControls {
  next(): void;
  prev(): void;
  end(): void;
  skip(): void;
  goTo(step: string | number): void;
  hasNext(): boolean;
  hasPrev(): boolean;
}

export interface TourLabels {
  next: string;
  prev: string;
  done: string;
  skip: string;
  close: string;
  /** e.g. `'{current} of {total}'` */
  progress: string;
}

export interface TourOptions {
  /** Id used for events and for remembering that the tour was seen. */
  id?: string;
  /** Defaults merged into every step. */
  stepDefaults?: Partial<TourStep>;
  /** Default `'none'`. */
  backdropClick?: BackdropClickBehavior;
  /** Arrow keys move, Escape closes. Default true. */
  keyboard?: boolean;
  /** Show "2 of 5". Default true. */
  showProgress?: boolean;
  /** Show the Skip button. Default true. */
  showSkip?: boolean;
  /** Show the close (×) button. Default true. */
  showClose?: boolean;
  /** Remember completion in storage (needs `id`). Default true. */
  persist?: boolean;
  /** Below this viewport width the popover becomes a bottom sheet. 0 disables. Default 600. */
  mobileBreakpoint?: number;
  /** Default `'auto'` (follows `prefers-color-scheme`). */
  theme?: 'light' | 'dark' | 'auto';
  /** Default: read from the document. */
  direction?: 'ltr' | 'rtl' | 'auto';
  labels?: Partial<TourLabels>;
  /** Return focus to the element that had it before the tour. Default true. */
  restoreFocus?: boolean;
}

export type TourEvent<S extends TourStep = TourStep> =
  | { type: 'start'; tourId?: string; steps: readonly S[] }
  | { type: 'show'; tourId?: string; step: S; index: number }
  | { type: 'hide'; tourId?: string; step: S; index: number }
  | { type: 'pause'; tourId?: string; step: S; index: number }
  | { type: 'resume'; tourId?: string; step: S; index: number }
  | { type: 'missingTarget'; tourId?: string; step: S; index: number }
  | { type: 'end'; tourId?: string; reason: TourEndReason; step?: S; index: number };

/** Where completed tours are remembered. */
export interface TourStorage {
  get(key: string): string | null;
  set(key: string, value: string): void;
  remove(key: string): void;
}
