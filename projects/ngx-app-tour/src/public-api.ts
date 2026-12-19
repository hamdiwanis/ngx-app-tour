/*
 * Public API of ngx-app-tour
 */
export { TourService, TourState, type StartOptions } from './lib/tour.service';
export { TourAnchorDirective } from './lib/tour-anchor.directive';
export { TourStepTemplateDirective } from './lib/tour-step-template.directive';
export { NgxAppTour } from './lib/tour.module';
export {
  provideAppTour,
  browserStorage,
  TOUR_CONFIG,
  TOUR_STORAGE,
  DEFAULT_LABELS,
  type ProvideAppTourExtras,
} from './lib/config';
export { computePosition, type PositionInput, type PositionResult } from './lib/position';
export type * from './lib/types';

/** @deprecated Use `TourStep`. */
export type { TourStep as IStepOption } from './lib/types';
