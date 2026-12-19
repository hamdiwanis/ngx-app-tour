import { Directive, inject, OnDestroy, TemplateRef } from '@angular/core';
import { TourService } from './tour.service';
import { TourStep, TourStepContext } from './types';

/**
 * Replaces the default popover body for every step that has no `stepTemplate` of its own.
 * Put it once, e.g. in your root component.
 *
 * ```html
 * <ng-template tourStepTemplate let-step let-tour="tour" let-index="index" let-total="total">
 *   <h3>{{ step.title }}</h3>
 *   <p>{{ step.content }}</p>
 *   <button (click)="tour.next()">Next ({{ index + 1 }}/{{ total }})</button>
 * </ng-template>
 * ```
 */
@Directive({ selector: 'ng-template[tourStepTemplate]' })
export class TourStepTemplateDirective implements OnDestroy {
  private readonly tour = inject(TourService);
  private readonly template = inject<TemplateRef<TourStepContext>>(TemplateRef);

  constructor() {
    this.tour.setDefaultTemplate(this.template);
  }

  ngOnDestroy(): void {
    if (this.tour.defaultTemplate() === this.template) this.tour.setDefaultTemplate(null);
  }

  /** Types `let-` variables in strict templates. */
  static ngTemplateContextGuard<S extends TourStep>(
    _dir: TourStepTemplateDirective,
    ctx: unknown,
  ): ctx is TourStepContext<S> {
    return true;
  }
}
