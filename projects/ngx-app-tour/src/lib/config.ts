import {
  EnvironmentProviders,
  InjectionToken,
  makeEnvironmentProviders,
  Provider,
} from '@angular/core';
import { TourLabels, TourOptions, TourStorage } from './types';

export type ResolvedTourOptions = Required<Omit<TourOptions, 'id' | 'labels'>> & {
  id?: string;
  labels: TourLabels;
};

export const DEFAULT_LABELS: TourLabels = {
  next: 'Next',
  prev: 'Back',
  done: 'Done',
  skip: 'Skip',
  close: 'Close tour',
  progress: '{current} of {total}',
};

export const DEFAULT_OPTIONS: ResolvedTourOptions = {
  stepDefaults: {},
  backdropClick: 'none',
  keyboard: true,
  showProgress: true,
  showSkip: true,
  showClose: true,
  persist: true,
  mobileBreakpoint: 600,
  theme: 'auto',
  direction: 'auto',
  labels: DEFAULT_LABELS,
  restoreFocus: true,
};

/** App-wide defaults, set with `provideAppTour()`. */
export const TOUR_CONFIG = new InjectionToken<TourOptions>('TOUR_CONFIG', {
  factory: () => ({}),
});

/** Where completed tours are remembered. Defaults to `localStorage` (no-op on the server). */
export const TOUR_STORAGE = new InjectionToken<TourStorage>('TOUR_STORAGE', {
  factory: () => browserStorage(),
});

export function browserStorage(): TourStorage {
  const store = (() => {
    try {
      return typeof localStorage !== 'undefined' ? localStorage : null;
    } catch {
      return null; // access denied (privacy mode, sandboxed iframe)
    }
  })();
  const memory = new Map<string, string>();
  return {
    get: (k) => (store ? store.getItem(k) : (memory.get(k) ?? null)),
    set: (k, v) => (store ? store.setItem(k, v) : memory.set(k, v)),
    remove: (k) => (store ? store.removeItem(k) : memory.delete(k)),
  };
}

export interface ProvideAppTourExtras {
  /** Replace the storage used to remember completed tours. */
  storage?: TourStorage;
}

/**
 * Sets app-wide tour defaults.
 *
 * ```ts
 * bootstrapApplication(App, { providers: [provideAppTour({ backdropClick: 'close' })] });
 * ```
 */
export function provideAppTour(
  options: TourOptions = {},
  extras: ProvideAppTourExtras = {},
): EnvironmentProviders {
  const providers: Provider[] = [{ provide: TOUR_CONFIG, useValue: options }];
  if (extras.storage) providers.push({ provide: TOUR_STORAGE, useValue: extras.storage });
  return makeEnvironmentProviders(providers);
}

export function resolveOptions(...layers: (TourOptions | undefined)[]): ResolvedTourOptions {
  const out: ResolvedTourOptions = { ...DEFAULT_OPTIONS, labels: { ...DEFAULT_LABELS } };
  for (const layer of layers) {
    if (!layer) continue;
    const { labels, stepDefaults, ...rest } = layer;
    Object.assign(out, Object.fromEntries(Object.entries(rest).filter(([, v]) => v !== undefined)));
    if (labels) out.labels = { ...out.labels, ...labels };
    if (stepDefaults) out.stepDefaults = { ...out.stepDefaults, ...stepDefaults };
  }
  return out;
}
