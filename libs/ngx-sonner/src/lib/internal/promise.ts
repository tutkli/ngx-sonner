import { reflectComponentType, Type } from '@angular/core';

/** Value of an option that can be a function, which is not a component. */
export function resolveOption<Value, Data>(
  option: Value | ((data: Data) => Value | Promise<Value>),
  data: Data
): Value | Promise<Value> {
  return isCallback<Value, Data>(option) ? option(data) : option;
}

export function isCallback<Value, Data>(
  option: unknown
): option is (data: Data) => Value | Promise<Value> {
  return (
    typeof option === 'function' &&
    !reflectComponentType(option as Type<unknown>)
  );
}

/**
 * Error of a promise that is resolved with a failed HTTP response or with an
 * error, or `undefined` if it is successful.
 */
export function getFailure(response: unknown): unknown {
  if (response instanceof Error) return response;
  if (typeof response !== 'object' || response === null) return undefined;

  const { ok, status } = response as Partial<Response>;
  return ok === false && typeof status === 'number'
    ? `HTTP error! status: ${status}`
    : undefined;
}
