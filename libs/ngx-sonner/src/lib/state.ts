import { signal, Type, untracked } from '@angular/core';
import {
  ExternalToast,
  PromiseData,
  PromiseT,
  ToastT,
  ToastTypes,
} from './types';

let toastsCounter = 0;

function createToastState() {
  const toasts = signal<ToastT[]>([]);

  function create(
    data: ExternalToast & {
      message?: string | Type<unknown>;
      type?: ToastTypes;
      promise?: PromiseT;
    }
  ) {
    const { message: title, ...rest } = data;
    const id =
      typeof data?.id === 'number' || (data.id && data.id?.length > 0)
        ? data.id
        : toastsCounter++;

    const dismissible = data.dismissible ?? true;
    const type = data.type ?? 'default';

    const changes = { ...rest, id, title, dismissible, type };

    if (untracked(toasts).some(toast => toast.id === id)) {
      toasts.update(prev =>
        prev.map(toast => (toast.id === id ? { ...toast, ...changes } : toast))
      );
    } else {
      toasts.update(prev => [changes, ...prev]);
    }

    return id;
  }

  function dismiss(id?: number | string) {
    if (id === undefined) {
      toasts.set([]);
      return;
    }
    toasts.update(prev => prev.filter(toast => toast.id !== id));

    return id;
  }

  function message(message: string | Type<unknown>, data?: ExternalToast) {
    return create({ ...data, type: 'default', message });
  }

  function error(message: string | Type<unknown>, data?: ExternalToast) {
    return create({ ...data, type: 'error', message });
  }

  function success(message: string | Type<unknown>, data?: ExternalToast) {
    return create({ ...data, type: 'success', message });
  }

  function info(message: string | Type<unknown>, data?: ExternalToast) {
    return create({ ...data, type: 'info', message });
  }

  function warning(message: string | Type<unknown>, data?: ExternalToast) {
    return create({ ...data, type: 'warning', message });
  }

  function loading(message: string | Type<unknown>, data?: ExternalToast) {
    return create({ ...data, type: 'loading', message });
  }

  function promise<ToastData>(
    promise: PromiseT<ToastData>,
    data?: PromiseData<ToastData>
  ) {
    if (!data) return;

    let id: string | number | undefined = undefined;
    if (data.loading !== undefined) {
      id = create({
        ...data,
        promise,
        type: 'loading',
        message: data.loading,
      });
    }

    const p = promise instanceof Promise ? promise : untracked(promise);

    let shouldDismiss = id !== undefined;

    p.then(response => {
      // @ts-expect-error: Incorrect response type
      if (response && typeof response.ok === 'boolean' && !response.ok) {
        shouldDismiss = false;

        const message =
          typeof data.error === 'function'
            ? // @ts-expect-error: TODO: Better function checking
              data.error(`HTTP error! status: ${response.status}`)
            : data.error;
        create({ id, type: 'error', message });
      } else if (data.success !== undefined) {
        shouldDismiss = false;

        const message =
          typeof data.success === 'function'
            ? // @ts-expect-error: TODO: Better function checking
              data.success(response)
            : data.success;
        create({ id, type: 'success', message });
      }
    })
      .catch(error => {
        if (data.error !== undefined) {
          shouldDismiss = false;
          const message =
            // @ts-expect-error: TODO: Better function checking
            typeof data.error === 'function' ? data.error(error) : data.error;
          create({ id, type: 'error', message });
        }
      })
      .finally(() => {
        if (shouldDismiss) {
          // Toast is still in load state (and will be indefinitely — dismiss it)
          dismiss(id);
          id = undefined;
        }

        data.finally?.();
      });

    return id;
  }

  function custom<T>(component: Type<T>, data?: ExternalToast) {
    const id = data?.id ?? toastsCounter++;
    create({ component, id, ...data });

    return id;
  }

  function reset() {
    toasts.set([]);
  }

  return {
    create,
    dismiss,
    message,
    error,
    success,
    info,
    warning,
    loading,
    promise,
    custom,
    reset,
    toasts: toasts.asReadonly(),
  };
}

export const toastState = createToastState();

// bind this to the toast function
function toastFunction(message: string | Type<unknown>, data?: ExternalToast) {
  return toastState.create({
    message,
    ...data,
  });
}

const basicToast = toastFunction;

export const toast = Object.assign(basicToast, {
  success: toastState.success,
  info: toastState.info,
  warning: toastState.warning,
  error: toastState.error,
  custom: toastState.custom,
  message: toastState.message,
  promise: toastState.promise,
  dismiss: toastState.dismiss,
  loading: toastState.loading,
});
