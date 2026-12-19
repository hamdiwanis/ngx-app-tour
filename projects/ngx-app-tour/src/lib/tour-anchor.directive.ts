import { Directive, effect, ElementRef, inject, input } from '@angular/core';
import { TourService } from './tour.service';

/**
 * Marks an element as a tour target.
 *
 * ```html
 * <button tourAnchor="save">Save</button>
 * ```
 *
 * The element gets the `touranchor--is-active` class while its step is shown.
 */
@Directive({
  selector: '[tourAnchor]',
  host: {
    '[class.touranchor--is-active]': 'isActive()',
  },
})
export class TourAnchorDirective {
  /** Id that steps refer to with `anchorId`. */
  readonly tourAnchor = input.required<string>();

  readonly elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tour = inject(TourService);

  constructor() {
    effect((onCleanup) => {
      const id = this.tourAnchor();
      const el = this.elementRef.nativeElement;
      this.tour.register(id, el);
      onCleanup(() => this.tour.unregister(id, el));
    });
  }

  isActive(): boolean {
    return this.tour.status() === 'running' && this.tour.target() === this.elementRef.nativeElement;
  }
}
