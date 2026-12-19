import { computePosition, parsePlacement, spotlightPath } from './position';

const vp = { width: 1000, height: 800 };
const pop = { width: 200, height: 100 };
const target = { top: 300, left: 400, width: 100, height: 40 };

describe('parsePlacement', () => {
  it('maps 1.x placement names', () => {
    expect(parsePlacement('topLeft', false)).toEqual({ side: 'top', align: 'start' });
    expect(parsePlacement('rightBottom', false)).toEqual({ side: 'right', align: 'end' });
  });

  it('mirrors left and right in RTL', () => {
    expect(parsePlacement('left', true).side).toBe('right');
    expect(parsePlacement('right-start', true)).toEqual({ side: 'left', align: 'start' });
    expect(parsePlacement('top', true).side).toBe('top');
  });

  it('defaults to auto', () => {
    expect(parsePlacement(undefined, false).side).toBe('auto');
  });
});

describe('computePosition', () => {
  const base = { target, popover: pop, viewport: vp, offset: 10, rtl: false };

  it('places below and centered', () => {
    const r = computePosition({ ...base, placement: 'bottom' });
    expect(r.side).toBe('bottom');
    expect(r.top).toBe(300 + 40 + 10);
    expect(r.left).toBe(400 + 50 - 100);
    expect(r.arrow).toBe(100);
  });

  it('places above, aligned to start and end', () => {
    expect(computePosition({ ...base, placement: 'top-start' })).toMatchObject({
      side: 'top',
      top: 300 - 100 - 10,
      left: 400,
    });
    expect(computePosition({ ...base, placement: 'top-end' }).left).toBe(500 - 200);
  });

  it('swaps start and end of top/bottom in RTL', () => {
    expect(computePosition({ ...base, rtl: true, placement: 'top-start' }).left).toBe(500 - 200);
  });

  it('places left and right, vertically centered', () => {
    expect(computePosition({ ...base, placement: 'left' })).toMatchObject({
      side: 'left',
      left: 400 - 200 - 10,
      top: 320 - 50,
    });
    expect(computePosition({ ...base, placement: 'right' }).left).toBe(510);
  });

  it('flips to the opposite side when there is no room', () => {
    const nearTop = { top: 20, left: 400, width: 100, height: 40 };
    const r = computePosition({ ...base, target: nearTop, placement: 'top' });
    expect(r.side).toBe('bottom');
  });

  it('picks the side with room for auto', () => {
    const nearBottom = { top: 740, left: 400, width: 100, height: 40 };
    expect(computePosition({ ...base, target: nearBottom, placement: 'auto' }).side).toBe('top');
  });

  it('keeps the popover inside the viewport and moves the arrow instead', () => {
    const nearLeft = { top: 300, left: 0, width: 40, height: 40 };
    const r = computePosition({ ...base, target: nearLeft, placement: 'bottom' });
    expect(r.left).toBe(8);
    expect(r.arrow).toBe(14); // clamped to the inset, still pointing as close as possible
  });

  it('centers when there is no target or placement is center', () => {
    expect(computePosition({ ...base, target: null, placement: 'bottom' })).toMatchObject({
      side: 'center',
      top: 350,
      left: 400,
      arrow: null,
    });
    expect(computePosition({ ...base, placement: 'center' }).side).toBe('center');
  });
});

describe('spotlightPath', () => {
  it('is just the viewport without a hole', () => {
    expect(spotlightPath(vp, null, 8)).toBe('M0 0H1000V800H0Z');
  });

  it('adds a rounded hole, radius clamped to half the size', () => {
    const d = spotlightPath(vp, { top: 10, left: 20, width: 30, height: 10 }, 50);
    expect(d.startsWith('M0 0H1000V800H0Z')).toBe(true);
    expect(d).toContain('A5 5');
  });
});
