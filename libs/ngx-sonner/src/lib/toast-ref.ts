import { ToastT } from './types';

/**
 * Reference to a toast, which can be injected by the components rendered
 * inside it.
 */
export abstract class ToastRef {
  /** Id of the toast, which can be used to update it. */
  abstract readonly id: ToastT['id'];

  /** Closes the toast and calls its `onDismiss` callback. */
  abstract dismiss(): void;
}
