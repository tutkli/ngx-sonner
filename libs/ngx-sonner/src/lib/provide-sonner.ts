import {
  computed,
  inject,
  InjectionToken,
  Injector,
  Provider,
  runInInjectionContext,
  Signal,
} from '@angular/core';
import { SonnerConfig } from './types';

const SONNER_CONFIG = new InjectionToken<SonnerConfig | (() => SonnerConfig)>(
  'SONNER_CONFIG'
);

/**
 * Sets the default options of the toasters, which their inputs override. Add it
 * to the providers of the application, or to those of a component to configure
 * only the toasters inside it.
 *
 * With a function, which can use `inject()`, the options are updated when the
 * signals that it reads change.
 */
export function provideSonner(
  config: SonnerConfig | (() => SonnerConfig)
): Provider {
  return { provide: SONNER_CONFIG, useValue: config };
}

export function injectSonnerConfig(): Signal<SonnerConfig> {
  const config = inject(SONNER_CONFIG, { optional: true }) ?? {};
  const injector = inject(Injector);

  return computed(() =>
    typeof config === 'function'
      ? runInInjectionContext(injector, config)
      : config
  );
}
