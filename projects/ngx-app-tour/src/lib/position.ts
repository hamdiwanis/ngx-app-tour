import { Alignment, LegacyPlacement, Placement, Side } from './types';

export interface Rect {
  top: number;
  left: number;
  width: number;
  height: number;
}

export interface Size {
  width: number;
  height: number;
}

export interface PositionInput {
  /** Target rect in viewport coordinates, or null for a centered step. */
  target: Rect | null;
  popover: Size;
  viewport: Size;
  placement: Placement | LegacyPlacement | undefined;
  offset: number;
  rtl: boolean;
  /** Min distance from viewport edges. */
  margin?: number;
  /** Min distance of the arrow from popover corners. */
  arrowInset?: number;
}

export interface PositionResult {
  top: number;
  left: number;
  side: Side | 'center';
  align: Alignment | 'center';
  /** Arrow position along the popover edge (x for top/bottom, y for left/right), px. */
  arrow: number | null;
}

const LEGACY: Record<LegacyPlacement, Placement> = {
  topLeft: 'top-start',
  topRight: 'top-end',
  bottomLeft: 'bottom-start',
  bottomRight: 'bottom-end',
  leftTop: 'left-start',
  leftBottom: 'left-end',
  rightTop: 'right-start',
  rightBottom: 'right-end',
};

const OPPOSITE: Record<Side, Side> = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };

/** Splits a placement into side and alignment, mirroring horizontally for RTL. */
export function parsePlacement(
  placement: Placement | LegacyPlacement | undefined,
  rtl: boolean,
): { side: Side | 'auto' | 'center'; align: Alignment | 'center' } {
  const p = (placement && (LEGACY as Record<string, Placement>)[placement]) || placement || 'auto';
  if (p === 'auto' || p === 'center') return { side: p, align: 'center' };
  const [rawSide, rawAlign] = p.split('-') as [Side, Alignment | undefined];
  let side = rawSide;
  if (rtl && (side === 'left' || side === 'right')) side = OPPOSITE[side];
  return { side, align: rawAlign ?? 'center' };
}

function spaceOn(side: Side, t: Rect, vp: Size): number {
  switch (side) {
    case 'top':
      return t.top;
    case 'bottom':
      return vp.height - (t.top + t.height);
    case 'left':
      return t.left;
    case 'right':
      return vp.width - (t.left + t.width);
  }
}

function needed(side: Side, pop: Size, offset: number): number {
  return (side === 'top' || side === 'bottom' ? pop.height : pop.width) + offset;
}

function chooseSide(
  preferred: Side | 'auto',
  t: Rect,
  pop: Size,
  vp: Size,
  offset: number,
  margin: number,
): Side {
  const order: Side[] =
    preferred === 'auto'
      ? ['bottom', 'top', 'right', 'left']
      : [
          preferred,
          OPPOSITE[preferred],
          ...(['bottom', 'top', 'right', 'left'] as Side[]).filter(
            (s) => s !== preferred && s !== OPPOSITE[preferred],
          ),
        ];
  const fits = order.find((s) => spaceOn(s, t, vp) - margin >= needed(s, pop, offset));
  if (fits) return fits;
  // Nothing fits: take the roomiest side.
  return order.reduce((best, s) =>
    spaceOn(s, t, vp) - needed(s, pop, offset) > spaceOn(best, t, vp) - needed(best, pop, offset)
      ? s
      : best,
  );
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(Math.max(v, min), Math.max(min, max));

/** Where to put the popover so it points at the target and stays on screen. Pure, so it is easy to test. */
export function computePosition(input: PositionInput): PositionResult {
  const { target: t, popover: pop, viewport: vp, offset, rtl } = input;
  const margin = input.margin ?? 8;
  const inset = input.arrowInset ?? 14;
  const parsed = parsePlacement(input.placement, rtl);

  if (!t || parsed.side === 'center') {
    return {
      top: Math.max(margin, (vp.height - pop.height) / 2),
      left: Math.max(margin, (vp.width - pop.width) / 2),
      side: 'center',
      align: 'center',
      arrow: null,
    };
  }

  const side = chooseSide(parsed.side, t, pop, vp, offset, margin);
  // Logical alignment: in RTL, "start" of a horizontal edge is the right.
  let align = parsed.align;
  if (rtl && (side === 'top' || side === 'bottom') && align !== 'center') {
    align = align === 'start' ? 'end' : 'start';
  }

  let top: number;
  let left: number;
  if (side === 'top' || side === 'bottom') {
    top = side === 'top' ? t.top - pop.height - offset : t.top + t.height + offset;
    left =
      align === 'start'
        ? t.left
        : align === 'end'
          ? t.left + t.width - pop.width
          : t.left + t.width / 2 - pop.width / 2;
  } else {
    left = side === 'left' ? t.left - pop.width - offset : t.left + t.width + offset;
    top =
      align === 'start'
        ? t.top
        : align === 'end'
          ? t.top + t.height - pop.height
          : t.top + t.height / 2 - pop.height / 2;
  }

  // Keep the popover on screen along the edge it is attached to.
  left = clamp(left, margin, vp.width - pop.width - margin);
  top = clamp(top, margin, vp.height - pop.height - margin);

  const arrow =
    side === 'top' || side === 'bottom'
      ? clamp(t.left + t.width / 2 - left, inset, pop.width - inset)
      : clamp(t.top + t.height / 2 - top, inset, pop.height - inset);

  return { top, left, side, align, arrow };
}

/** True when the rect is fully inside the viewport. */
export function isFullyVisible(r: Rect, vp: Size): boolean {
  return r.top >= 0 && r.left >= 0 && r.top + r.height <= vp.height && r.left + r.width <= vp.width;
}

/** SVG path of a full-viewport rectangle with a rounded-rect hole (even-odd fill). */
export function spotlightPath(vp: Size, hole: Rect | null, radius: number): string {
  const outer = `M0 0H${vp.width}V${vp.height}H0Z`;
  if (!hole) return outer;
  const { top: y, left: x, width: w, height: h } = hole;
  const r = Math.max(0, Math.min(radius, w / 2, h / 2));
  const f = (n: number) => Math.round(n * 100) / 100;
  return (
    outer +
    `M${f(x + r)} ${f(y)}H${f(x + w - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w)} ${f(y + r)}` +
    `V${f(y + h - r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)}` +
    `H${f(x + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(y + h - r)}` +
    `V${f(y + r)}A${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)}Z`
  );
}

export function lerpRect(a: Rect, b: Rect, k: number): Rect {
  return {
    top: a.top + (b.top - a.top) * k,
    left: a.left + (b.left - a.left) * k,
    width: a.width + (b.width - a.width) * k,
    height: a.height + (b.height - a.height) * k,
  };
}

export function padRect(r: Rect, pad: number): Rect {
  return {
    top: r.top - pad,
    left: r.left - pad,
    width: r.width + pad * 2,
    height: r.height + pad * 2,
  };
}
