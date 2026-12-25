import {
  Component,
  effect,
  inject,
  input,
  PLATFORM_ID,
  signal,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgxSonnerToaster, toast, ToastRef } from 'ngx-sonner';
import { render, sleep } from '../testing/render';
import { renderToaster as setup } from '../testing/toaster-host';
import { toastState } from './state';

@Component({
  selector: 'ngx-sonner-icon-templates-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster>
      <ng-template #successIcon><b class="custom-success"></b></ng-template>
      <ng-template #loadingIcon><b class="custom-loading"></b></ng-template>
      <ng-template #closeIcon><b class="custom-close"></b></ng-template>
    </ngx-sonner-toaster>
  `,
})
class IconTemplatesHost {}

@Component({
  selector: 'ngx-sonner-toast-ref-test',
  template: `
    <button class="revert" (click)="revert()">{{ toastRef.id }}</button>
  `,
})
class ToastRefContent {
  protected readonly toastRef = inject(ToastRef);
  readonly onRevert = input<() => void>();

  protected revert() {
    this.onRevert()?.();
    this.toastRef.dismiss();
  }
}

@Component({
  selector: 'ngx-sonner-several-toasters-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster class="main" />
    <ngx-sonner-toaster id="side" class="side" position="top-left" />
  `,
})
class SeveralToastersHost {}

@Component({
  selector: 'ngx-sonner-styled-toaster-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster
      class="custom-toaster"
      [style]="{ '--width': '500px' }" />
  `,
})
class StyledToasterHost {}

function getToast(container: Element, text: string) {
  const element = Array.from(
    container.querySelectorAll<HTMLElement>('[data-sonner-toast]')
  ).find(toast => toast.textContent?.includes(text));
  if (!element) throw new Error(`Toast "${text}" not found`);
  return element;
}

describe('Toaster regressions', () => {
  beforeEach(() => {
    toastState.reset();
  });

  describe('timers', () => {
    it('should keep an infinite toast open when it is updated', async () => {
      const { queryByText } = await setup();

      const id = toast('Step 1', { duration: Infinity });
      await sleep(50);
      toast('Step 2', { id, duration: Infinity });
      await sleep(400);

      expect(queryByText('Step 2')).not.toBeNull();
    });

    it('should respect an infinite duration set on the toaster', async () => {
      const { queryByText } = await setup({ duration: Infinity });

      const id = toast('Step 1');
      await sleep(50);
      toast('Step 2', { id });
      await sleep(400);

      expect(queryByText('Step 2')).not.toBeNull();
    });

    it('should close an infinite toast updated with a finite duration', async () => {
      const { queryByText } = await setup();
      const onAutoClose = vi.fn();

      const id = toast('Step 1', { duration: Infinity });
      await sleep(50);
      toast('Step 2', { id, duration: 100, onAutoClose });
      await sleep(500);

      expect(queryByText('Step 2')).toBeNull();
      expect(onAutoClose).toHaveBeenCalledTimes(1);
    });

    it('should not restart the timer when another toast is updated', async () => {
      const { queryByText } = await setup();

      const id = toast('Other', { duration: Infinity });
      toast('Closing', { duration: 1000 });
      await sleep(700);
      toast('Other updated', { id, duration: Infinity });

      await vi.waitFor(() => expect(queryByText('Closing')).toBeNull(), 900);
      expect(queryByText('Other updated')).not.toBeNull();
    });

    it('should not start the timer of a toast updated while hovered', async () => {
      const { container, queryByText } = await setup();

      toast('Other', { duration: Infinity });
      const id = toast('Step 1', { duration: Infinity });
      await sleep(50);
      const list = container.querySelector('ol') as HTMLElement;
      list.dispatchEvent(new MouseEvent('mouseenter'));
      await sleep(50);
      toast('Step 2', { id, duration: 100 });
      await sleep(400);
      expect(queryByText('Step 2')).not.toBeNull();

      list.dispatchEvent(new MouseEvent('mouseleave'));
      await vi.waitFor(() => expect(queryByText('Step 2')).toBeNull(), 2000);
    });
  });

  describe('state', () => {
    it('should not track its own state when called inside an effect', async () => {
      await setup();
      const source = signal(0);
      let runs = 0;

      TestBed.runInInjectionContext(() =>
        effect(() => {
          source();
          runs++;
          if (runs < 10) toast('From effect');
        })
      );
      await sleep(100);
      expect(runs).toBe(1);

      source.set(1);
      await sleep(100);
      expect(runs).toBe(2);
    });

    it('should render toasts created before the toaster', async () => {
      toast('Early toast');
      const { queryByText } = await setup();
      await sleep(50);

      expect(queryByText('Early toast')).not.toBeNull();
    });
  });

  describe('update', () => {
    it('should replace a custom component with a message', async () => {
      const { query, queryByText } = await setup();

      const id = toast.custom(ToastRefContent, { duration: Infinity });
      await sleep(50);
      toast.success('Done', { id });
      await sleep(50);

      expect(query('.revert')).toBeNull();
      expect(queryByText('Done')).not.toBeNull();
    });

    it('should not inherit the options of a toast that is closing', () => {
      const id = toast('Old', { description: 'Old', position: 'top-left' });
      toast.dismiss(id);
      toast('New', { id });

      const [updated] = toast.getToasts();
      expect(updated.title).toBe('New');
      expect(updated.description).toBeUndefined();
      expect(updated.position).toBeUndefined();
    });

    it('should return the generated id of a custom toast', () => {
      const id = toast.custom(ToastRefContent, { id: '' });

      expect(toast.getToasts()[0].id).toBe(id);
    });
  });

  describe('keyboard', () => {
    const pressHotKey = () =>
      document.dispatchEvent(
        new KeyboardEvent('keydown', { code: 'KeyT', altKey: true })
      );

    it('should ignore the shortcut when it is empty', async () => {
      const { query } = await setup({ hotKey: [] });
      toast('Toast', { duration: Infinity });
      await sleep(50);

      const trigger = query('[data-testid="trigger"]');
      trigger?.focus();
      pressHotKey();

      expect(document.activeElement).toBe(trigger);
    });

    it('should focus the list of the newest toast', async () => {
      const { container } = await setup();
      toast('Default', { duration: Infinity });
      toast('Newest', { duration: Infinity, position: 'top-left' });
      await sleep(50);

      pressHotKey();

      const list = getToast(container, 'Newest').closest('ol');
      expect(document.activeElement).toBe(list);
    });

    it('should return the focus when leaving the toasts', async () => {
      const { container, query } = await setup();
      toast('Toast', { duration: Infinity });
      await sleep(50);

      const trigger = query('[data-testid="trigger"]');
      trigger?.focus();
      pressHotKey();
      const element = getToast(container, 'Toast');
      element.focus();
      expect(document.activeElement).toBe(element);
      element.blur();

      expect(document.activeElement).toBe(trigger);
    });

    it('should collapse the toasts when leaving them', async () => {
      const { container } = await setup();
      toast('Back', { duration: Infinity });
      toast('Front', { duration: Infinity });
      await sleep(50);
      const front = getToast(container, 'Front');

      pressHotKey();
      await sleep(50);
      expect(front.dataset['expanded']).toBe('true');
      front.focus();
      front.blur();
      await sleep(50);

      expect(front.dataset['expanded']).toBe('false');
    });

    it('should return the focus when the focused toast is closed', async () => {
      const { container, query } = await setup();
      const id = toast('Toast', { duration: Infinity });
      await sleep(50);

      const trigger = query('[data-testid="trigger"]');
      trigger?.focus();
      pressHotKey();
      getToast(container, 'Toast').focus();
      toast.dismiss(id);

      await vi.waitFor(() => expect(document.activeElement).toBe(trigger));
    });

    it('should not take the focus from other elements', async () => {
      const { container, query } = await setup();
      toast('Toast', { duration: Infinity });
      await sleep(50);
      const other = document.createElement('input');
      document.body.append(other);

      query('[data-testid="trigger"]')?.focus();
      getToast(container, 'Toast').focus();
      other.focus();

      expect(document.activeElement).toBe(other);
      other.remove();
    });

    it('should not close a toast while it is focused', async () => {
      const { container, queryByText } = await setup();
      toast('Focused', { duration: 150 });
      await sleep(50);

      const element = getToast(container, 'Focused');
      element.focus();
      await sleep(500);
      expect(queryByText('Focused')).not.toBeNull();

      element.blur();
      await vi.waitFor(() => expect(queryByText('Focused')).toBeNull(), 2000);
    });
  });

  describe('dismiss', () => {
    it('should play the exit animation before removing the toast', async () => {
      const { container, queryByText } = await setup();
      const onDismiss = vi.fn();

      const id = toast('Closing', { duration: Infinity, onDismiss });
      toast('Other', { duration: Infinity });
      await sleep(50);
      expect(toast.dismiss(id)).toBe(id);
      await sleep(50);

      expect(getToast(container, 'Closing').dataset['removed']).toBe('true');
      expect(getToast(container, 'Other').dataset['removed']).toBe('false');
      await sleep(300);
      expect(queryByText('Closing')).toBeNull();
      expect(queryByText('Other')).not.toBeNull();
      expect(onDismiss).not.toHaveBeenCalled();
    });

    it('should close every toast without an id', async () => {
      const { container } = await setup();
      const removed = () =>
        Array.from(
          container.querySelectorAll<HTMLElement>('[data-sonner-toast]')
        ).map(element => element.dataset['removed']);

      toast('First', { duration: Infinity });
      toast('Second', { duration: Infinity, position: 'top-left' });
      await sleep(50);
      toast.dismiss();
      await sleep(50);

      expect(removed()).toEqual(['true', 'true']);
      await sleep(300);
      expect(removed()).toEqual([]);
    });

    it('should keep open a toast updated while it is closing', async () => {
      const { container } = await setup();

      const id = toast('Closing', { duration: Infinity });
      await sleep(50);
      toast.dismiss(id);
      await sleep(50);
      toast('Updated', { id, duration: Infinity });
      await sleep(400);

      expect(getToast(container, 'Updated').dataset['removed']).toBe('false');
    });

    it('should remove the toasts when there is no toaster', async () => {
      toast('Without toaster');
      toast.dismiss();
      await sleep(300);

      expect(toastState.toasts()).toEqual([]);
    });

    it('should keep the offset of a closing toast and move the others', async () => {
      const { container } = await setup();
      const offsetOf = (text: string) =>
        getToast(container, text).style.getPropertyValue('--offset');

      toast('Third', { duration: Infinity });
      const id = toast('Second', { duration: Infinity });
      toast('First', { duration: Infinity });
      await sleep(50);
      expect([offsetOf('Second'), offsetOf('Third')]).toEqual(['14px', '28px']);

      toast.dismiss(id);
      await sleep(50);
      expect([offsetOf('Second'), offsetOf('Third')]).toEqual(['14px', '14px']);
    });

    it('should call onDismiss once when the close button is clicked twice', async () => {
      const { query, click } = await setup({ closeButton: true });
      const onDismiss = vi.fn();

      toast('Closing', { onDismiss });
      await sleep(50);
      await click(query('[data-close-button]'));
      await click(query('[data-close-button]'));

      expect(onDismiss).toHaveBeenCalledTimes(1);
    });
  });

  describe('swipe', () => {
    const swipe = async (element: HTMLElement, x: number, y: number) => {
      element.setPointerCapture = vi.fn();
      const send = (type: string, clientX: number, clientY: number) =>
        element.dispatchEvent(
          new PointerEvent(type, { bubbles: true, clientX, clientY })
        );

      send('pointerdown', 0, 0);
      send('pointermove', x / 2, y / 2);
      send('pointermove', x, y);
      await sleep(50);
      const amounts = ['x', 'y'].map(axis =>
        element.style.getPropertyValue(`--swipe-amount-${axis}`)
      );
      send('pointerup', x, y);
      await sleep(50);
      return amounts;
    };

    it.each([
      { direction: 'right', x: 60, y: 5, amounts: ['60px', ''] },
      { direction: 'bottom', x: 5, y: 60, amounts: ['', '60px'] },
    ])(
      'should dismiss a toast swiped to the $direction',
      async ({ direction, x, y, amounts }) => {
        const { container } = await setup();
        const onDismiss = vi.fn();
        toast('Swiped', { duration: Infinity, onDismiss });
        await sleep(50);

        const element = getToast(container, 'Swiped');
        expect(await swipe(element, x, y)).toEqual(amounts);
        expect(element.dataset['removed']).toBe('true');
        expect(element.dataset['swipeDirection']).toBe(direction);
        expect(onDismiss).toHaveBeenCalledTimes(1);
      }
    );

    it('should return to its place when swiped in other direction', async () => {
      const { container } = await setup();
      toast('Swiped', { duration: Infinity });
      await sleep(50);

      const element = getToast(container, 'Swiped');
      const [amount] = await swipe(element, -60, 0);
      expect(parseFloat(amount)).toBeGreaterThan(-60);
      expect(element.dataset['removed']).toBe('false');
      expect(element.dataset['swiping']).toBe('false');
      expect(element.style.getPropertyValue('--swipe-amount-x')).toBe('');
    });

    it('should not start while the text of the toast is selected', async () => {
      const { container } = await setup();
      toast('Swiped', { duration: Infinity });
      await sleep(50);

      const element = getToast(container, 'Swiped');
      window.getSelection()?.selectAllChildren(element);
      await swipe(element, 60, 0);
      expect(element.dataset['removed']).toBe('false');

      window.getSelection()?.removeAllRanges();
      await swipe(element, 60, 0);
      expect(element.dataset['removed']).toBe('true');
    });

    it('should use the directions of the toaster', async () => {
      const { container } = await setup({ swipeDirections: ['left'] });
      toast('Swiped', { duration: Infinity });
      await sleep(50);

      const element = getToast(container, 'Swiped');
      await swipe(element, 60, 0);
      expect(element.dataset['removed']).toBe('false');
      await swipe(element, -60, 0);
      expect(element.dataset['removed']).toBe('true');
    });
  });

  describe('toaster', () => {
    it('should render only the toasts of each toaster', async () => {
      const { query } = await render(SeveralToastersHost);

      toast('Main');
      toast('Side', { toasterId: 'side' });
      await sleep(50);

      expect(query('ol.main')?.textContent.trim()).toBe('Main');
      expect(query('ol.side')?.textContent.trim()).toBe('Side');
    });

    it('should render the toasts in the body', async () => {
      const { host, query, fixture } = await setup();

      toast('Outside');
      await sleep(50);

      const container = query('[data-sonner-container]');
      expect(container?.parentElement).toBe(document.body);
      expect(host.querySelector('[data-sonner-toast]')).toBeNull();

      fixture.destroy();
      expect(query('[data-sonner-container]')).toBeNull();
    });

    it('should keep the live region without toasts', async () => {
      const { query } = await setup();
      const region = query('[data-sonner-container]');
      expect(region?.getAttribute('aria-live')).toBe('polite');
      expect(region?.children).toHaveLength(0);

      toast('Outside');
      await sleep(50);
      expect(query('[data-sonner-container]')).toBe(region);
      toast.dismiss();

      await vi.waitFor(() => expect(region?.children).toHaveLength(0));
      expect(region?.isConnected).toBe(true);
    });

    it('should use an alert only for the important toasts', async () => {
      const { container } = await setup();

      toast('Normal');
      toast('Important', { important: true });
      await sleep(50);

      expect(getToast(container, 'Normal').getAttribute('role')).toBeNull();
      expect(getToast(container, 'Important').getAttribute('role')).toBe(
        'alert'
      );
    });

    it('should hide the decorative icons from assistive technologies', async () => {
      const { container } = await setup({ closeButton: true });

      toast.info('Info');
      toast.loading('Loading');
      await sleep(50);

      for (const selector of [
        'ngx-sonner-icon',
        'ngx-sonner-loader',
        '[data-close-button] svg',
      ]) {
        const icon = container.querySelector(selector);
        expect(icon?.getAttribute('aria-hidden')).toBe('true');
      }
    });

    it('should resume the timers after a pressed toast is removed', async () => {
      const { container, queryByText } = await setup();

      const id = toast('Pressed', { duration: Infinity, dismissible: false });
      await sleep(50);
      getToast(container, 'Pressed')
        .querySelector('[data-title]')
        ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
      toast.dismiss(id);
      await vi.waitFor(() => expect(queryByText('Pressed')).toBeNull(), 2000);
      document.body.dispatchEvent(
        new PointerEvent('pointerup', { bubbles: true })
      );

      toast('Next', { duration: 100 });
      await sleep(50);
      expect(queryByText('Next')).not.toBeNull();
      await vi.waitFor(() => expect(queryByText('Next')).toBeNull(), 2000);
    });

    it('should render the toasts inside the toaster', async () => {
      const { host } = await setup({ appendToBody: false });

      toast('Inside');
      await sleep(50);

      expect(
        host.querySelector('ngx-sonner-toaster [data-sonner-toast]')
      ).not.toBeNull();
    });

    it('should apply its class and style to the list', async () => {
      const { query } = await render(StyledToasterHost);

      toast('Styled');
      await sleep(50);

      const list = query('ol');
      expect(list?.classList.contains('custom-toaster')).toBe(true);
      expect(list?.style.getPropertyValue('--width')).toBe('500px');
    });

    it('should apply the gap', async () => {
      const { container } = await setup({ gap: 30 });

      toast('Second');
      toast('First');
      await sleep(50);

      const { style } = getToast(container, 'Second');
      expect(style.getPropertyValue('--offset')).toBe('30px');
    });

    it('should not close the toasts while the page is hidden', async () => {
      const { queryByText } = await setup();
      const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
      document.dispatchEvent(new Event('visibilitychange'));

      toast('Paused', { duration: 100 });
      await sleep(500);
      expect(queryByText('Paused')).not.toBeNull();

      hidden.mockRestore();
      document.dispatchEvent(new Event('visibilitychange'));
      await vi.waitFor(() => expect(queryByText('Paused')).toBeNull(), 2000);
    });
  });

  describe('ToastRef', () => {
    it('should close only the toast of the component', async () => {
      const { container, query, click } = await setup();
      const onDismiss = vi.fn();
      const onRevert = vi.fn();

      toast('Other', { duration: Infinity });
      toast.custom(ToastRefContent, {
        id: 'custom',
        inputs: { onRevert },
        onDismiss,
      });
      await sleep(50);
      expect(query('.revert')?.textContent).toBe('custom');
      await click(query('.revert'));
      await click(query('.revert'));

      const element = query('.revert')?.closest('li');
      expect(element?.dataset['removed']).toBe('true');
      expect(getToast(container, 'Other').dataset['removed']).toBe('false');
      expect(onRevert).toHaveBeenCalled();
      expect(onDismiss).toHaveBeenCalledTimes(1);
      expect(onDismiss.mock.calls[0][0].id).toBe('custom');
      await vi.waitFor(() => expect(query('.revert')).toBeNull(), 2000);
    });

    it.each(['title', 'description', 'icon'])(
      'should be available in a component used as %s',
      async slot => {
        const { query, click } = await setup();
        const component = ToastRefContent;

        if (slot === 'title') toast(component);
        else toast('With component', { [slot]: component });
        await sleep(50);
        await click(query('.revert'));

        const element = query('.revert')?.closest('li');
        expect(element?.dataset['removed']).toBe('true');
      }
    );
  });

  describe('loading', () => {
    it('should stay open until it is updated', async () => {
      const { queryByText } = await setup({ duration: 100 });

      const id = toast.loading('Loading');
      await sleep(500);
      expect(queryByText('Loading')).not.toBeNull();

      toast.success('Loaded', { id });
      await sleep(50);
      expect(queryByText('Loaded')).not.toBeNull();
      await sleep(500);
      expect(queryByText('Loaded')).toBeNull();
    });

    it('should close after its own duration', async () => {
      const { queryByText } = await setup();

      toast.loading('Loading', { duration: 100 });
      await sleep(500);

      expect(queryByText('Loading')).toBeNull();
    });
  });

  describe('settled promises', () => {
    it('should close after the duration of a later loading toast', async () => {
      const { queryByText } = await setup();

      const id = toast.promise(Promise.resolve(), {
        loading: 'Saving',
        success: 'Saved',
      });
      await vi.waitFor(() => expect(queryByText('Saved')).not.toBeNull());
      toast.loading('Syncing', { id, duration: 100 });
      await vi.waitFor(() => expect(queryByText('Syncing')).not.toBeNull());

      await vi.waitFor(() => expect(queryByText('Syncing')).toBeNull());
    });

    it('should stay open when its loading message is updated', async () => {
      const { queryByText } = await setup();

      const id = toast.promise(new Promise(() => undefined), {
        loading: 'Saving',
        success: 'Saved',
        duration: 100,
      });
      toast.loading('Still saving', { id });
      await sleep(500);

      expect(queryByText('Still saving')).not.toBeNull();
    });
  });

  it('should not render toasts on the server', async () => {
    const { container } = await render(NgxSonnerToaster, {
      providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
    });

    toast('Server toast');
    await sleep(50);

    expect(container.querySelector('[data-sonner-toast]')).toBeNull();
  });

  describe('layout', () => {
    it('should stack each position independently', async () => {
      const { container } = await setup();

      toast('Bottom 1');
      toast('Top', { position: 'top-left' });
      toast('Bottom 2');
      await sleep(50);

      const styleOf = (text: string) => getToast(container, text).style;
      expect(styleOf('Top').getPropertyValue('--offset')).toBe('0px');
      expect(styleOf('Top').getPropertyValue('--z-index')).toBe('1');
      expect(styleOf('Bottom 2').getPropertyValue('--offset')).toBe('0px');
      expect(styleOf('Bottom 2').getPropertyValue('--z-index')).toBe('2');
      expect(styleOf('Bottom 1').getPropertyValue('--offset')).toBe('14px');
      expect(styleOf('Bottom 1').getPropertyValue('--z-index')).toBe('1');
    });

    it('should measure a toast again when it is updated', async () => {
      const { container, query } = await setup();
      const offsetHeight = vi
        .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
        .mockImplementation(function (this: HTMLElement) {
          return this.textContent?.includes('Long') ? 90 : 50;
        });

      toast('First', { duration: Infinity });
      const id = toast('Second', { duration: Infinity });
      await sleep(50);
      const { style } = getToast(container, 'First');
      expect(style.getPropertyValue('--offset')).toBe('64px');

      toast('Long content', { id, duration: Infinity });
      await sleep(50);
      expect(style.getPropertyValue('--offset')).toBe('104px');
      expect(query('ol')?.style.getPropertyValue('--front-toast-height')).toBe(
        '90px'
      );

      offsetHeight.mockRestore();
    });

    it('should group a toast that repeats the position of the toaster', async () => {
      const { container } = await setup();

      toast('Implicit');
      toast('Explicit', { position: 'bottom-right' });
      await sleep(50);

      const { style } = getToast(container, 'Implicit');
      expect(style.getPropertyValue('--offset')).toBe('14px');
    });

    it('should stay expanded when a toast arrives while hovering', async () => {
      const { container } = await setup();

      toast('First');
      toast('Second');
      await sleep(50);
      container
        .querySelector('ol')
        ?.dispatchEvent(new MouseEvent('mouseenter'));
      await sleep(50);
      toast('Third');
      await sleep(50);

      expect(getToast(container, 'First').dataset['expanded']).toBe('true');
    });
  });

  describe('options', () => {
    it('should render the custom icon of the close button', async () => {
      const { query } = await render(IconTemplatesHost);

      toast('With close button', { closeButton: true });
      await sleep(50);

      expect(query('[data-close-button] .custom-close')).not.toBeNull();
      expect(query('[data-close-button] svg')).toBeNull();
    });

    it('should configure the close button through toastOptions', async () => {
      const { container } = await setup({
        toastOptions: { closeButton: true, closeButtonAriaLabel: 'Cerrar' },
      });

      toast('Closable');
      toast('Fixed', { closeButton: false });
      await sleep(50);

      const buttonOf = (text: string) =>
        getToast(container, text).querySelector('[data-close-button]');
      expect(buttonOf('Closable')?.getAttribute('aria-label')).toBe('Cerrar');
      expect(buttonOf('Fixed')).toBeNull();
    });

    it('should give priority to the rich colors of the toast', async () => {
      const { container } = await render(NgxSonnerToaster, {
        inputs: { richColors: true },
      });

      toast.success('Default');
      toast.success('Plain', { richColors: false });
      await sleep(50);

      const richColorsOf = (text: string) =>
        getToast(container, text).dataset['richColors'];
      expect(richColorsOf('Default')).toBe('true');
      expect(richColorsOf('Plain')).toBe('false');
    });

    it('should apply the classes of the icon, loader and content', async () => {
      const { query } = await setup({
        toastOptions: { classes: { icon: 'icon', content: 'content' } },
      });

      toast.loading('Loading', { classes: { icon: 'own', loader: 'loader' } });
      await sleep(50);

      expect(query('[data-icon].icon.own .loader')).not.toBeNull();
      expect(query('[data-content].content')).not.toBeNull();
    });

    it('should return the toasts that are open', () => {
      const id = toast('Closing');
      toast('Open');
      toast.dismiss(id);

      expect(toast.getToasts().map(({ title }) => title)).toEqual(['Open']);
    });
  });

  describe('customization', () => {
    it('should render icon templates in every toast', async () => {
      const { container } = await render(IconTemplatesHost);

      toast.success('First');
      await sleep(50);
      toast.success('Second');
      toast.loading('Third');
      toast.error('Fourth');
      await sleep(50);

      expect(container.querySelectorAll('.custom-success').length).toBe(2);
      expect(container.querySelectorAll('.custom-loading').length).toBe(1);
      expect(
        getToast(container, 'Fourth').querySelector('ngx-sonner-icon')
      ).not.toBeNull();
    });

    it('should apply the style options, giving priority to the toast', async () => {
      const { container } = await setup({
        toastOptions: { style: { color: 'red', opacity: '0.5' } },
      });

      toast('Styled', { style: { color: 'blue' } });
      await sleep(50);

      const { style } = getToast(container, 'Styled');
      expect(style.color).toBe('blue');
      expect(style.opacity).toBe('0.5');
    });

    it('should apply the button styles, giving priority to the toast', async () => {
      const { container } = await setup({
        toastOptions: {
          actionButtonStyle: 'color: red',
          cancelButtonStyle: 'color: red',
        },
      });

      toast('Styled', {
        action: { label: 'Action', onClick: () => undefined },
        cancel: { label: 'Cancel' },
        actionButtonStyle: 'color: blue',
      });
      await sleep(50);

      const element = getToast(container, 'Styled');
      const colorOf = (selector: string) =>
        element.querySelector<HTMLElement>(selector)?.style.color;
      expect(colorOf('[data-button]:not([data-cancel])')).toBe('blue');
      expect(colorOf('[data-cancel]')).toBe('red');
    });

    it('should render the default icons', async () => {
      const { container } = await render(NgxSonnerToaster);

      toast.success('With icon');
      toast.loading('With loader');
      toast('Without icon');
      await sleep(50);

      expect(
        getToast(container, 'With icon').querySelector('[data-icon] svg')
      ).not.toBeNull();
      expect(
        getToast(container, 'With loader').querySelector('.sonner-spinner')
      ).not.toBeNull();
      expect(
        getToast(container, 'Without icon').querySelector('[data-icon]')
      ).toBeNull();
    });

    it('should render the toasts as children of the list', async () => {
      const { query } = await setup();
      toast('Hello');
      await sleep(50);

      expect(query('ol > li[data-sonner-toast]')).not.toBeNull();
    });

    it('should use containerAriaLabel as the region label', async () => {
      const { query } = await setup({ containerAriaLabel: 'Avisos' });
      toast('Hello');
      await sleep(50);

      expect(query('section[aria-label="Avisos"]')).not.toBeNull();
    });

    it('should keep the default region label', async () => {
      const { query } = await setup();
      toast('Hello');
      await sleep(50);

      expect(query('section[aria-label="Notifications alt+T"]')).not.toBeNull();
    });

    it('should keep the toast open when cancel prevents the default', async () => {
      const { click, queryByText } = await setup();
      const onClick = vi.fn((event: MouseEvent) => event.preventDefault());

      toast('Cancelable', { cancel: { label: 'Cancel', onClick } });
      await sleep(50);
      await click(queryByText('Cancel'));
      await sleep(400);

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(queryByText('Cancelable')).not.toBeNull();
    });

    it('should close the toast when cancel does not prevent the default', async () => {
      const { click, queryByText } = await setup();
      const onClick = vi.fn();

      toast('Cancelable', { cancel: { label: 'Cancel', onClick } });
      await sleep(50);
      await click(queryByText('Cancel'));
      await sleep(400);

      expect(onClick).toHaveBeenCalledTimes(1);
      expect(queryByText('Cancelable')).toBeNull();
    });
  });
});
