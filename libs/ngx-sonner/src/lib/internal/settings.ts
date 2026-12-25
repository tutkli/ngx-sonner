import { SonnerConfig } from '../types';
import { GAP, TOAST_LIFETIME, VISIBLE_TOASTS_AMOUNT } from './constants';

type OptionalSetting =
  'offset' | 'mobileOffset' | 'swipeDirections' | 'containerAriaLabel';

/** Options of a toaster once the default values are applied. */
export type ToasterSettings = Required<Omit<SonnerConfig, OptionalSetting>> &
  Pick<SonnerConfig, OptionalSetting>;

const DEFAULT_SETTINGS: ToasterSettings = {
  theme: 'light',
  position: 'bottom-right',
  expand: false,
  richColors: false,
  closeButton: false,
  invert: false,
  duration: TOAST_LIFETIME,
  visibleToasts: VISIBLE_TOASTS_AMOUNT,
  gap: GAP,
  hotKey: ['altKey', 'KeyT'],
  dir: 'auto',
  appendToBody: true,
  toastOptions: {},
};

/**
 * Applies the options over the default ones, ignoring those that are
 * `undefined`. The `toastOptions` of both are merged.
 */
export function resolveSettings(
  config: SonnerConfig,
  inputs: SonnerConfig
): ToasterSettings {
  return {
    ...DEFAULT_SETTINGS,
    ...omitUndefined(config),
    ...omitUndefined(inputs),
    toastOptions: {
      ...config.toastOptions,
      ...omitUndefined(inputs.toastOptions ?? {}),
    },
  };
}

function omitUndefined<T extends object>(options: T): T {
  return Object.fromEntries(
    Object.entries(options).filter(([, value]) => value !== undefined)
  ) as T;
}
