import { signal, Type, untracked } from '@angular/core';
import { TIME_BEFORE_UNMOUNT } from './internal/constants';
import { getFailure, isCallback, resolveOption } from './internal/promise';
import {
  ActiveToast,
  ExternalToast,
  PromiseData,
  PromiseMessage,
  PromiseT,
  ToastT,
  ToastTypes,
} from './types';

let toastsCounter = 0;

/** Inputs that a toast keeps when it is updated with the same component. */
function getReusableInputs(
  previous: Pick<ToastT, 'component' | 'title' | 'inputs'>,
  next: Pick<ToastT, 'component' | 'title'>
) {
  const isSameComponent =
    (previous.component ?? previous.title) === (next.component ?? next.title);
  return isSameComponent ? previous.inputs : undefined;
}

function createToastState() {
  const toasts = signal<ActiveToast[]>([]);
  const removals = new Map<ToastT['id'], ReturnType<typeof setTimeout>>();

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

    const changes = {
      component: undefined,
      inputs: undefined,
      ...rest,
      id,
      title,
      dismissible,
      type,
      closing: false,
    };

    cancelRemoval(id);

    if (untracked(toasts).some(toast => toast.id === id)) {
      toasts.update(prev =>
        prev.map(toast => {
          if (toast.id !== id) return toast;
          if (toast.closing) return changes;
          const isLoadingAgain = type === 'loading' && toast.type !== 'loading';
          return {
            ...toast,
            promise: isLoadingAgain ? undefined : toast.promise,
            ...changes,
            inputs: changes.inputs ?? getReusableInputs(toast, changes),
          };
        })
      );
    } else {
      toasts.update(prev => [changes, ...prev]);
    }

    return id;
  }

  function isOpen(id: number | string) {
    return untracked(toasts).some(toast => toast.id === id && !toast.closing);
  }

  /**
   * Closes a toast, or all of them without an id. They stay in the state until
   * their exit animation ends.
   */
  function dismiss(id?: number | string) {
    const ids = untracked(toasts)
      .filter(toast => !toast.closing && (id === undefined || toast.id === id))
      .map(toast => toast.id);

    if (ids.length > 0) {
      toasts.update(prev =>
        prev.map(toast =>
          ids.includes(toast.id) ? { ...toast, closing: true } : toast
        )
      );
      for (const id of ids) {
        removals.set(
          id,
          setTimeout(() => remove(id), TIME_BEFORE_UNMOUNT)
        );
      }
    }

    return id;
  }

  function remove(id: number | string) {
    removals.delete(id);
    toasts.update(prev => prev.filter(toast => toast.id !== id));
  }

  function cancelRemoval(id: number | string) {
    clearTimeout(removals.get(id));
    removals.delete(id);
  }

  function message<C>(
    message: string | Type<C>,
    data?: ExternalToast<NoInfer<C>>
  ) {
    return create({ ...data, type: 'default', message });
  }

  function error<C>(
    message: string | Type<C>,
    data?: ExternalToast<NoInfer<C>>
  ) {
    return create({ ...data, type: 'error', message });
  }

  function success<C>(
    message: string | Type<C>,
    data?: ExternalToast<NoInfer<C>>
  ) {
    return create({ ...data, type: 'success', message });
  }

  function info<C>(
    message: string | Type<C>,
    data?: ExternalToast<NoInfer<C>>
  ) {
    return create({ ...data, type: 'info', message });
  }

  function warning<C>(
    message: string | Type<C>,
    data?: ExternalToast<NoInfer<C>>
  ) {
    return create({ ...data, type: 'warning', message });
  }

  function loading<C>(
    message: string | Type<C>,
    data?: ExternalToast<NoInfer<C>>
  ) {
    return create({ ...data, type: 'loading', message });
  }

  function promise<ToastData>(
    promise: PromiseT<ToastData>,
    data?: PromiseData<ToastData>
  ) {
    if (!data) return;

    const {
      loading,
      success,
      error,
      description,
      finally: onFinally,
      ...options
    } = data;

    const id =
      loading === undefined
        ? undefined
        : create({
            ...options,
            promise,
            type: 'loading',
            message: loading,
            description: isCallback(description) ? undefined : description,
          });

    const show = async <Data>(
      type: 'success' | 'error',
      message: PromiseMessage<Data> | undefined,
      data: Data
    ) => {
      if (message === undefined) {
        if (id !== undefined) dismiss(id);
        return;
      }

      const content = await resolveOption(message, data);
      const resultDescription = await resolveOption(description, data);
      create({
        ...(id !== undefined && isOpen(id) ? {} : options),
        inputs: options.inputs,
        description: resultDescription,
        ...(typeof content === 'object' ? content : { message: content }),
        ...(id === undefined ? {} : { id }),
        type,
      });
    };

    const settle = async () => {
      try {
        const response = await (typeof promise === 'function'
          ? untracked(promise)
          : promise);
        const failure = getFailure(response);
        if (failure === undefined) await show('success', success, response);
        else await show('error', error, failure);
      } catch (reason) {
        await show('error', error, reason);
      } finally {
        await onFinally?.();
      }
    };
    void settle();

    return id;
  }

  function custom<C>(component: Type<C>, data?: ExternalToast<NoInfer<C>>) {
    return create({ ...data, component });
  }

  /** Toasts that are open, without those that are closing. */
  function getToasts(): ToastT[] {
    return toasts().filter(toast => !toast.closing);
  }

  function reset() {
    for (const timeoutId of removals.values()) clearTimeout(timeoutId);
    removals.clear();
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
    getToasts,
    reset,
    toasts: toasts.asReadonly(),
  };
}

export const toastState = createToastState();

// bind this to the toast function
function toastFunction<C>(
  message: string | Type<C>,
  data?: ExternalToast<NoInfer<C>>
) {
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
  getToasts: toastState.getToasts,
});
