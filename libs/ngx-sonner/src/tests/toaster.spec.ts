import { noop } from 'rxjs';
import { toastState } from '../lib/state';
import {
  ToasterTestComponent,
  ToastTestInputs,
} from './toaster-test.component';
import { render, sleep } from './utils';

async function setup(inputs: ToastTestInputs) {
  const { click, query, ...rest } = await render(ToasterTestComponent, {
    inputs,
  });
  const trigger = () => click(query('[data-testid="trigger"]'));

  return { trigger, query, ...rest };
}

describe('Toaster', () => {
  beforeEach(() => {
    toastState.reset();
  });

  it('should render a toast', async () => {
    const { trigger, container, queryByText } = await setup({
      callback: toast => toast('Hello world'),
    });

    await trigger();
    expect(queryByText('Hello world')).not.toBeNull();

    const toasts = Array.from(
      container.querySelectorAll('[data-sonner-toast]')
    );
    expect(toasts.length).toBe(1);
  });

  it('should show a toast with custom duration', async () => {
    const { trigger, queryByText } = await setup({
      callback: toast => toast('Custom duration', { duration: 300 }),
    });

    expect(queryByText('Custom duration')).toBeNull();

    await trigger();
    expect(queryByText('Custom duration')).not.toBeNull();

    await sleep(600);
    expect(queryByText('Custom duration')).toBeNull();
  });

  it('should reset duration on a toast update', async () => {
    const { trigger, queryByText } = await setup({
      callback: toast => {
        const id = toast('Loading', { duration: 2000 });

        setTimeout(() => {
          toast.success('Finished loading!', { id });
        }, 1500);
      },
    });

    await trigger();
    expect(queryByText('Loading')).not.toBeNull();
    await sleep(1700);
    expect(queryByText('Loading')).toBeNull();
    expect(queryByText('Finished loading!')).not.toBeNull();
    // there would only be ~.5 seconds left on the original toast
    // so we're going to wait .5 seconds to make sure the timer is reset
    await sleep(500);
    expect(queryByText('Finished loading!')).not.toBeNull();
    // finally we'll wait another 1500ms to make sure the toast closes after 2 seconds
    // since the original toast had a duration of 2 seconds
    await sleep(2000);
    expect(queryByText('Finished loading!')).toBeNull();
  });

  it('should allow duration updates on toast update', async () => {
    const { trigger, queryByText } = await setup({
      callback: toast => {
        const id = toast('Loading', { duration: 2000 });

        setTimeout(() => {
          toast.success('Finished loading!', { id, duration: 4000 });
        }, 1000);
      },
    });

    await trigger();
    expect(queryByText('Loading')).not.toBeNull();
    await sleep(1200);
    expect(queryByText('Loading')).toBeNull();
    expect(queryByText('Finished loading!')).not.toBeNull();
    await sleep(2200);
    expect(queryByText('Finished loading!')).not.toBeNull();
  });

  it('should show correct toast content based on promise state', async () => {
    const { trigger, queryByText } = await setup({
      callback: toast =>
        toast.promise<string>(
          () =>
            new Promise(resolve =>
              setTimeout(() => {
                resolve('Loaded');
              }, 500)
            ),
          {
            loading: 'Loading...',
            success: data => data,
            error: 'Error',
          }
        ),
    });

    await trigger();
    expect(queryByText('Loading...')).not.toBeNull();
    await sleep(800);
    expect(queryByText('Loading...')).toBeNull();
    expect(queryByText('Loaded')).not.toBeNull();
  });

  it('should focus the toast when hotkey is pressed', async () => {
    const { trigger, queryByText } = await setup({
      callback: toast => toast('Hello world', { duration: 5000 }),
    });

    await trigger();
    expect(queryByText('Hello world')).not.toBeNull();

    document.dispatchEvent(
      new KeyboardEvent('keydown', { altKey: true, code: 'KeyT' })
    );
    await sleep(100);
    expect(document.activeElement).toBeInstanceOf(HTMLOListElement);
  });

  it('should not immediately close the toast when reset', async () => {
    const { trigger, queryByText } = await setup({
      callback: toast => {
        const id = toast('Loading', { duration: 4000 });

        setTimeout(() => {
          toast.success('Finished loading!', { id });
        }, 1000);
      },
    });

    await trigger();
    expect(queryByText('Loading')).not.toBeNull();
    await sleep(2050);
    expect(queryByText('Loading')).toBeNull();
    expect(queryByText('Finished loading!')).not.toBeNull();
    await sleep(1000);
    expect(queryByText('Finished loading!')).not.toBeNull();
  });

  it('should render toast with custom class', async () => {
    const { trigger, query } = await setup({
      callback: toast =>
        toast('Hello world', {
          classes: {
            toast: 'test-class',
          },
        }),
    });

    await trigger();
    const toast = query('[data-sonner-toast]');
    expect(toast?.classList.contains('test-class')).toBe(true);
  });

  it('should render cancel button custom styles', async () => {
    const { trigger, query } = await setup({
      callback: toast =>
        toast('Hello world', {
          cancel: {
            label: 'Cancel',
          },
          cancelButtonStyle: 'background-color: rgb(254, 226, 226)',
        }),
    });

    await trigger();
    const cancelButton = query('[data-cancel]');
    expect(cancelButton?.style.backgroundColor).toBe('rgb(254, 226, 226)');
  });

  it('should render action button custom styles', async () => {
    const { trigger, query } = await setup({
      callback: toast =>
        toast('Hello world', {
          action: {
            label: 'Do something',
            onClick: noop,
          },
          actionButtonStyle: 'background-color: rgb(219, 239, 255)',
        }),
    });

    await trigger();
    const actionButton = query('[data-button]');
    expect(actionButton?.style.backgroundColor).toBe('rgb(219, 239, 255)');
  });

  it('should reflect toaster dir correctly', async () => {
    const { trigger, query } = await setup({
      callback: toast => toast('Hello world'),
      dir: 'rtl',
    });

    await trigger();
    const toaster = query('[data-sonner-toaster]');
    expect(toaster?.getAttribute('dir')).toBe('rtl');
  });

  it('should reflect toaster dark theme correctly', async () => {
    const { trigger, query } = await setup({
      callback: toast => toast('Hello world'),
      theme: 'dark',
    });

    await trigger();
    const toaster = query('[data-sonner-toaster]');
    expect(toaster?.getAttribute('data-theme')).toBe('dark');
  });

  it('should show close button correctly', async () => {
    const { trigger, query } = await setup({
      callback: toast => toast('Hello world'),
      closeButton: true,
    });

    await trigger();
    const closeButton = query('[data-close-button]');
    expect(closeButton).not.toBeNull();
  });

  it('should not show close button if the toast has closeButton false', async () => {
    const { trigger, query } = await setup({
      callback: toast => toast('Hello world', { closeButton: false }),
      closeButton: true,
    });

    await trigger();
    const closeButton = query('[data-close-button]');
    expect(closeButton).toBeNull();
  });

  it('should show close button if the toast has closeButton true', async () => {
    const { trigger, query } = await setup({
      callback: toast => toast('Hello world', { closeButton: true }),
      closeButton: false,
    });

    await trigger();
    const closeButton = query('[data-close-button]');
    expect(closeButton).not.toBeNull();
  });

  it('should render the custom icon when provided', async () => {
    const { trigger, query } = await setup({
      callback: toast => toast.success('Hello world'),
    });
    await trigger();
    expect(query('[data-icon] svg.lucide-badge-check')).not.toBeNull();
  });
});
