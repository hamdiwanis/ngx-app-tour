import { isFullyVisible, Rect } from './position';

export function viewportSize(): { width: number; height: number } {
  const de = document.documentElement;
  return {
    width: de.clientWidth || window.innerWidth,
    height: de.clientHeight || window.innerHeight,
  };
}

export function rectOf(el: Element): Rect {
  const r = el.getBoundingClientRect();
  return { top: r.top, left: r.left, width: r.width, height: r.height };
}

/** Rendered, i.e. not `display: none` and not detached. */
export function isRendered(el: Element): boolean {
  return el.isConnected && el.getClientRects().length > 0;
}

export function prefersReducedMotion(): boolean {
  return typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Resolves `find()` to a rendered element, waiting for DOM changes up to `timeout` ms.
 * Resolves `null` on timeout or abort.
 */
export function waitForElement(
  find: () => Element | null,
  timeout: number,
  abort?: AbortSignal,
): Promise<Element | null> {
  const now = find();
  if (now && isRendered(now)) return Promise.resolve(now);
  if (timeout <= 0 || abort?.aborted) return Promise.resolve(null);

  return new Promise((resolve) => {
    let done = false;
    let raf = 0;
    const finish = (el: Element | null) => {
      if (done) return;
      done = true;
      observer.disconnect();
      clearTimeout(timer);
      cancelAnimationFrame(raf);
      abort?.removeEventListener('abort', onAbort);
      resolve(el);
    };
    const check = () => {
      raf = 0;
      const el = find();
      if (el && isRendered(el)) finish(el);
    };
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(check);
    };
    const onAbort = () => finish(null);
    const observer = new MutationObserver(schedule);
    observer.observe(document.body, { childList: true, subtree: true, attributes: true });
    const timer = setTimeout(() => finish(null), timeout);
    abort?.addEventListener('abort', onAbort);
  });
}

/**
 * Scrolls `el` into view if it isn't fully visible and resolves once scrolling settles.
 * Checks again afterwards, in case another scroll (an earlier step's, the user's) was still running.
 */
export async function scrollIntoViewIfNeeded(
  el: Element,
  smooth: boolean,
  /** Space at the bottom covered by tour UI (the mobile bottom sheet), px. */
  bottomInset = 0,
): Promise<void> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const block = scrollNeeded(el, bottomInset);
    if (!block) return;
    el.scrollIntoView({ block, inline: 'nearest', behavior: smooth ? 'smooth' : 'auto' });
    await settle(el);
  }
}

/** How to scroll `el` into view, or null if it is visible enough already. */
function scrollNeeded(el: Element, bottomInset: number): ScrollLogicalPosition | null {
  // Respect `scroll-padding` on the root, which is how pages declare sticky headers/footers.
  const pad = scrollPadding();
  const full = viewportSize();
  const vp = {
    width: full.width,
    height: full.height - pad.top - Math.max(pad.bottom, bottomInset),
  };
  const raw = rectOf(el);
  const r = { ...raw, top: raw.top - pad.top };
  if (isFullyVisible(r, vp)) return null;
  // Taller than most of the viewport: showing its top is enough.
  const tooTall = r.height > vp.height * 0.8;
  if (tooTall && r.top >= 0 && r.top < vp.height / 3) return null;
  return tooTall || bottomInset ? 'start' : 'center';
}

/** Resolves when the element's position stops changing (or after 800 ms). */
function settle(el: Element): Promise<void> {
  return new Promise((resolve) => {
    const start = performance.now();
    let last = rectOf(el);
    let still = 0;
    const tick = () => {
      const now = rectOf(el);
      still = now.top === last.top && now.left === last.left ? still + 1 : 0;
      last = now;
      if (still >= 3 || performance.now() - start > 800) resolve();
      else requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });
}

function scrollPadding(): { top: number; bottom: number } {
  const cs = getComputedStyle(document.documentElement);
  const num = (v: string) => (v.endsWith('px') ? parseFloat(v) : 0);
  return { top: num(cs.scrollPaddingTop), bottom: num(cs.scrollPaddingBottom) };
}

const EDITABLE = /^(INPUT|TEXTAREA|SELECT)$/;

/** True when keyboard input is going to a text field, so tour shortcuts should stay out of the way. */
export function isEditable(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return EDITABLE.test(target.tagName) || target.isContentEditable;
}

export function documentIsRtl(el?: Element | null): boolean {
  const node = el ?? document.documentElement;
  return getComputedStyle(node).direction === 'rtl';
}
