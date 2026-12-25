import { ChangeDetectionStrategy, Component } from '@angular/core';
import { toast } from 'ngx-sonner';
import { toastState } from '../lib/state';
import { sleep } from './utils';

@Component({
  selector: 'ngx-sonner-promise-test',
  template: 'Component',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
class PromiseTestComponent {}

describe('toast.promise', () => {
  const settled = async () => {
    await sleep(20);
    expect(toast.getToasts().length).toBe(1);
    return toast.getToasts()[0];
  };

  afterEach(() => toastState.reset());

  it('should add the description of the result', async () => {
    toast.promise(Promise.resolve({ name: 'Sonner' }), {
      loading: 'Loading',
      success: ({ name }) => `${name} added`,
      description: data => `Result: ${JSON.stringify(data)}`,
    });
    expect(toast.getToasts()[0]).toMatchObject({
      type: 'loading',
      title: 'Loading',
      description: undefined,
    });

    expect(await settled()).toMatchObject({
      type: 'success',
      title: 'Sonner added',
      description: 'Result: {"name":"Sonner"}',
    });
  });

  it('should apply the options of the result to the same toast', async () => {
    const id = toast.promise(Promise.reject('Offline'), {
      loading: 'Loading',
      description: 'Shared',
      duration: 1000,
      error: async reason => ({
        message: `Failed: ${reason}`,
        description: 'Try again',
        duration: 5000,
      }),
    });

    expect(await settled()).toMatchObject({
      id,
      type: 'error',
      title: 'Failed: Offline',
      description: 'Try again',
      duration: 5000,
    });
  });

  it('should render components as messages', async () => {
    toast.promise(Promise.resolve(), {
      loading: 'Loading',
      success: PromiseTestComponent,
      description: PromiseTestComponent,
    });

    expect(await settled()).toMatchObject({
      title: PromiseTestComponent,
      description: PromiseTestComponent,
    });
  });

  it('should keep the options without a loading message', async () => {
    const id = toast.promise(Promise.resolve(), {
      success: 'Done',
      id: 'custom',
      position: 'top-left',
    });

    expect(id).toBeUndefined();
    expect(await settled()).toMatchObject({
      id: 'custom',
      title: 'Done',
      position: 'top-left',
    });
  });

  it.each([
    {
      name: 'a failed response',
      value: { ok: false, status: 500 },
      expected: 'HTTP error! status: 500',
    },
    { name: 'an error', value: new Error('Oops'), expected: 'Error: Oops' },
  ])(
    'should show the error when resolved with $name',
    async ({ value, expected }) => {
      const success = vi.fn();
      toast.promise(Promise.resolve(value), {
        loading: 'Loading',
        success,
        error: reason => String(reason),
      });

      expect(await settled()).toMatchObject({ type: 'error', title: expected });
      expect(success).not.toHaveBeenCalled();
    }
  );

  it('should show the error thrown by the success function', async () => {
    toast.promise(Promise.resolve(), {
      loading: 'Loading',
      success: () => {
        throw 'Oops';
      },
      error: reason => String(reason),
    });

    expect(await settled()).toMatchObject({ type: 'error', title: 'Oops' });
  });

  it('should show the error thrown by the function of the promise', async () => {
    toast.promise(
      () => {
        throw new Error('Offline');
      },
      { loading: 'Loading', error: error => `${error}` }
    );

    await vi.waitFor(() =>
      expect(toast.getToasts()).toMatchObject([
        { type: 'error', title: 'Error: Offline' },
      ])
    );
  });

  it('should keep the options if the toast was dismissed', async () => {
    let resolve!: () => void;
    const promise = new Promise<void>(done => (resolve = done));
    const id = toast.promise(promise, {
      loading: 'Loading',
      success: 'Saved',
      position: 'top-left',
    });
    toast.dismiss(id);
    await sleep(300);
    expect(toast.getToasts()).toEqual([]);

    resolve();
    await vi.waitFor(() =>
      expect(toast.getToasts()).toMatchObject([
        { id, title: 'Saved', position: 'top-left' },
      ])
    );
  });

  it('should dismiss the toast without a message for the result', async () => {
    const onFinally = vi.fn();
    toast.promise(Promise.resolve(), {
      loading: 'Loading',
      finally: onFinally,
    });
    await sleep(20);

    expect(toast.getToasts()).toEqual([]);
    expect(onFinally).toHaveBeenCalledTimes(1);
  });
});
