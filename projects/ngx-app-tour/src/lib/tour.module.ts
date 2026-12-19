import { ModuleWithProviders, NgModule } from '@angular/core';
import { provideAppTour } from './config';
import { TourAnchorDirective } from './tour-anchor.directive';
import { TourStepTemplateDirective } from './tour-step-template.directive';
import { TourOptions } from './types';

/**
 * NgModule wrapper for apps that still use modules. Standalone apps import
 * `TourAnchorDirective` / `TourStepTemplateDirective` directly.
 */
@NgModule({
  imports: [TourAnchorDirective, TourStepTemplateDirective],
  exports: [TourAnchorDirective, TourStepTemplateDirective],
})
export class NgxAppTour {
  static forRoot(options: TourOptions = {}): ModuleWithProviders<NgxAppTour> {
    return { ngModule: NgxAppTour, providers: [provideAppTour(options)] };
  }
}
