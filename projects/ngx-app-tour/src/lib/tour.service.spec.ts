import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { provideAppTour } from './config';
import { TourAnchorDirective } from './tour-anchor.directive';
import { TourService } from './tour.service';
import { TourEvent, TourStep, TourStorage } from './types';

@Component({
  imports: [TourAnchorDirective],
  template: `
    <button tourAnchor="a" id="a">A</button>
    <button tourAnchor="b" id="b">B</button>
    @if (showC()) {
      <button tourAnchor="c" id="c">C</button>
    }
    <input id="field" />
  `,
})
class Host {
  showC = signal(true);
}

class MemoryStorage implements TourStorage {
  data = new Map<string, string>();
  get = (k: string) => this.data.get(k) ?? null;
  set = (k: string, v: string) => void this.data.set(k, v);
  remove = (k: string) => void this.data.delete(k);
}

/** Lets pending promises, timers and frames run. */
async function flush(fixture: ComponentFixture<unknown>, rounds = 6) {
  for (let i = 0; i < rounds; i++) {
    fixture.detectChanges();
    await new Promise((r) => setTimeout(r, 5));
  }
  fixture.detectChanges();
}

function key(type: string) {
  document.dispatchEvent(new KeyboardEvent('keydown', { key: type, bubbles: true }));
}

describe('TourService', () => {
  let fixture: ComponentFixture<Host>;
  let tour: TourService;
  let events: TourEvent[];
  let storage: MemoryStorage;

  const steps: TourStep[] = [
    { id: 'one', anchorId: 'a', title: 'One', content: 'first' },
    { id: 'two', anchorId: 'b', title: 'Two', content: 'second' },
    { id: 'three', anchorId: 'c', title: 'Three', content: 'third' },
  ];

  beforeAll(() => {
    // jsdom has no layout: report every connected element as rendered.
    Element.prototype.getClientRects = function () {
      return (this.isConnected ? [{}] : []) as unknown as DOMRectList;
    };
    Element.prototype.scrollIntoView ??= () => {};
  });

  beforeEach(async () => {
    storage = new MemoryStorage();
    TestBed.configureTestingModule({
      imports: [Host],
      providers: [provideRouter([]), provideAppTour({}, { storage })],
    });
    fixture = TestBed.createComponent(Host);
    tour = TestBed.inject(TourService);
    events = [];
    tour.events$.subscribe((e) => events.push(e));
    await flush(fixture);
  });

  afterEach(() => tour.end());

  it('walks through the steps and completes', async () => {
    tour.start(steps);
    await flush(fixture);
    expect(tour.status()).toBe('running');
    expect(tour.index()).toBe(0);
    expect(tour.target()?.id).toBe('a');
    expect(document.getElementById('a')!.classList).toContain('touranchor--is-active');
    expect(document.querySelector('.ngx-tour-popover')?.textContent).toContain('first');

    tour.next();
    await flush(fixture);
    expect(tour.step()?.id).toBe('two');
    expect(tour.hasPrev()).toBe(true);

    tour.next();
    await flush(fixture);
    expect(tour.hasNext()).toBe(false);

    tour.next();
    await flush(fixture);
    expect(tour.status()).toBe('idle');
    expect(events.at(-1)).toMatchObject({ type: 'end', reason: 'completed' });
    // Fades out, then is removed.
    expect(document.querySelector('ngx-tour-overlay')?.classList).toContain('ngx-tour-leaving');
    await new Promise((r) => setTimeout(r, 300));
    expect(document.querySelector('ngx-tour-overlay')).toBeNull();
  });

  it('emits show and hide once per step', async () => {
    tour.start(steps);
    await flush(fixture);
    tour.next();
    await flush(fixture);
    expect(events.map((e) => e.type)).toEqual(['start', 'show', 'hide', 'show']);
  });

  it('goes back and jumps by id or index, including index 0', async () => {
    tour.start(steps, { at: 'three' });
    await flush(fixture);
    expect(tour.index()).toBe(2);
    tour.prev();
    await flush(fixture);
    expect(tour.index()).toBe(1);
    tour.goTo(0);
    await flush(fixture);
    expect(tour.index()).toBe(0);
  });

  it('honours nextStep: 0', async () => {
    tour.start([steps[0], { ...steps[1], nextStep: 0 }], { at: 1 });
    await flush(fixture);
    tour.next();
    await flush(fixture);
    expect(tour.index()).toBe(0);
  });

  it('skips a step whose target never appears', async () => {
    fixture.componentInstance.showC.set(false);
    await flush(fixture);
    tour.start([steps[0], { ...steps[2], targetTimeout: 20 }, steps[1]]);
    await flush(fixture);
    tour.next();
    await flush(fixture, 12);
    expect(tour.step()?.id).toBe('two');
    expect(events.some((e) => e.type === 'missingTarget')).toBe(true);
  });

  it('waits for a target that appears later', async () => {
    fixture.componentInstance.showC.set(false);
    await flush(fixture);
    tour.start([{ ...steps[2], targetTimeout: 1000 }]);
    await flush(fixture);
    expect(tour.transitioning()).toBe(true);
    fixture.componentInstance.showC.set(true);
    await flush(fixture, 10);
    expect(tour.target()?.id).toBe('c');
  });

  it('shows a centered step when missingTarget is center', async () => {
    tour.start([{ target: '#nope', content: 'x', targetTimeout: 10, missingTarget: 'center' }]);
    await flush(fixture, 10);
    expect(tour.status()).toBe('running');
    expect(tour.target()).toBeNull();
  });

  it('finds targets by selector, element and function', async () => {
    const el = document.getElementById('b')!;
    tour.start([{ target: '#a' }, { target: el }, { target: () => document.getElementById('c') }]);
    await flush(fixture);
    expect(tour.target()?.id).toBe('a');
    tour.next();
    await flush(fixture);
    expect(tour.target()).toBe(el);
    tour.next();
    await flush(fixture);
    expect(tour.target()?.id).toBe('c');
  });

  it('nextOn: advances on the event and blocks the arrow key', async () => {
    tour.start([{ ...steps[0], nextOn: 'click' }, steps[1]]);
    await flush(fixture);
    expect(tour.canAdvanceByUser()).toBe(false);
    key('ArrowRight');
    await flush(fixture);
    expect(tour.index()).toBe(0);

    document.getElementById('a')!.click();
    await flush(fixture);
    expect(tour.index()).toBe(1);
  });

  it('nextOn: removes its listener when the step is left another way', async () => {
    tour.start([{ ...steps[0], nextOn: 'click' }, steps[1], steps[2]]);
    await flush(fixture);
    tour.goTo(2);
    await flush(fixture);
    document.getElementById('a')!.click();
    await flush(fixture);
    expect(tour.index()).toBe(2);
  });

  it('keyboard: arrows move, Escape closes, text fields are ignored', async () => {
    tour.start(steps);
    await flush(fixture);
    key('ArrowRight');
    await flush(fixture);
    expect(tour.index()).toBe(1);
    key('ArrowLeft');
    await flush(fixture);
    expect(tour.index()).toBe(0);

    document
      .getElementById('field')!
      .dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
    await flush(fixture);
    expect(tour.index()).toBe(0);

    key('Escape');
    await flush(fixture);
    expect(tour.status()).toBe('idle');
    expect(events.at(-1)).toMatchObject({ type: 'end', reason: 'closed' });
  });

  it('keyboard: one key press moves exactly one step', async () => {
    tour.start(steps);
    await flush(fixture);
    key('ArrowRight');
    await flush(fixture);
    expect(events.filter((e) => e.type === 'show')).toHaveLength(2);
  });

  it('keyboard: fast presses chain through steps that are still loading', async () => {
    tour.start(steps);
    await flush(fixture);
    key('ArrowRight');
    key('ArrowRight'); // second press lands while step two is still transitioning
    await flush(fixture);
    expect(tour.index()).toBe(2);
  });

  it('canAdvance gates Next', async () => {
    const ok = signal(false);
    tour.start([{ ...steps[0], canAdvance: () => ok() }, steps[1]]);
    await flush(fixture);
    const next = () => document.querySelector<HTMLButtonElement>('.ngx-tour-btn-primary')!;
    expect(next().disabled).toBe(true);
    ok.set(true);
    await flush(fixture);
    expect(next().disabled).toBe(false);
  });

  it('beforeShow can skip a step', async () => {
    tour.start([steps[0], { ...steps[1], beforeShow: () => false }, steps[2]]);
    await flush(fixture);
    tour.next();
    await flush(fixture);
    expect(tour.step()?.id).toBe('three');
  });

  it('pause and resume', async () => {
    tour.start(steps, { at: 1 });
    await flush(fixture);
    tour.toggle(true);
    expect(tour.status()).toBe('paused');
    tour.toggle(true);
    await flush(fixture);
    expect(tour.status()).toBe('running');
    expect(tour.index()).toBe(1);
  });

  it('remembers completed and skipped tours', async () => {
    expect(tour.startIfNotSeen('intro', steps)).toBe(true);
    await flush(fixture);
    tour.skip();
    expect(tour.isSeen('intro')).toBe(true);
    expect(tour.startIfNotSeen('intro', steps)).toBe(false);
    tour.reset('intro');
    expect(tour.isSeen('intro')).toBe(false);
  });

  it('does not remember a closed tour', async () => {
    tour.start(steps, { id: 'x' });
    await flush(fixture);
    tour.end();
    expect(tour.isSeen('x')).toBe(false);
  });

  it('starts defined tours by id', async () => {
    tour.define('named', steps.slice(1));
    tour.start('named');
    await flush(fixture);
    expect(tour.step()?.id).toBe('two');
    expect(tour.options().id).toBe('named');
  });

  it('applies stepDefaults and labels', async () => {
    tour.start(steps, {
      stepDefaults: { title: 'Default', pulse: true },
      labels: { next: 'Weiter' },
    });
    await flush(fixture);
    expect(tour.steps()[0].pulse).toBe(true);
    expect(document.querySelector('.ngx-tour-btn-primary')?.textContent?.trim()).toBe('Weiter');
  });

  it('navigates for steps with a route', async () => {
    const router = TestBed.inject(Router);
    const spy = vi.spyOn(router, 'navigateByUrl').mockResolvedValue(true);
    tour.start([{ ...steps[0], route: '/somewhere' }]);
    await flush(fixture);
    expect(spy).toHaveBeenCalledWith('/somewhere');
    expect(tour.index()).toBe(0);
  });

  it('keeps 1.x API working', async () => {
    tour.initialize(steps, { title: 'legacy' });
    tour.startAt(1);
    await flush(fixture);
    expect(tour.currentStep?.id).toBe('two');
    expect(tour.getStatus()).toBe(1);
  });

  it('restores focus when the tour ends', async () => {
    const field = document.getElementById('field') as HTMLInputElement;
    field.focus();
    tour.start(steps);
    await flush(fixture);
    tour.end();
    expect(document.activeElement).toBe(field);
  });

  it('tolerates the same anchor id twice', async () => {
    const el = document.createElement('div');
    document.body.appendChild(el);
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    tour.register('a', el);
    tour.start([steps[0]]);
    await flush(fixture);
    expect(tour.target()).toBe(el);
    tour.unregister('a', el);
    el.remove();
    warn.mockRestore();
  });
});
