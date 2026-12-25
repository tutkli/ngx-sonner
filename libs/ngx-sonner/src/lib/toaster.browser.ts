import { Dialog } from '@angular/cdk/dialog';
import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgxSonnerToaster, toast } from 'ngx-sonner';
import {
  clickAt,
  dragWithMouse,
  dragWithTouch,
  getCenter,
  isOnTop,
  moveMouse,
} from '../testing/pointer';
import { render, sleep } from '../testing/render';
import { renderToaster, ToasterHostOptions } from '../testing/toaster-host';
import { toastState } from './state';

const LONG_TEXT = 'A long description that takes several lines. '.repeat(8);

@Component({
  selector: 'ngx-sonner-dialog-content-test',
  template: `
    <button>In the dialog</button>
  `,
})
class DialogContent {}

@Component({
  selector: 'ngx-sonner-native-dialog-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster />
    <dialog #dialog>
      <ngx-sonner-toaster id="dialog" [appendToBody]="false" />
    </dialog>
  `,
})
class NativeDialogHost {
  readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
}

const contentHeight = signal(40);

@Component({
  selector: 'ngx-sonner-growing-test',
  template: `
    <div [style.height.px]="height()">Growing</div>
  `,
})
class GrowingContent {
  protected readonly height = contentHeight;
}

function setup(options: ToasterHostOptions = {}) {
  return renderToaster({ duration: Infinity, ...options });
}

function findToast(text: string) {
  return Array.from(
    document.querySelectorAll<HTMLElement>('[data-sonner-toast]')
  ).find(element => element.textContent?.includes(text));
}

/** Waits until a toast is rendered and the animations have ended. */
async function getToast(text: string) {
  const element = await vi.waitFor(() => {
    const element = findToast(text);
    if (element?.dataset['mounted'] !== 'true') {
      throw new Error(`Toast "${text}" is not mounted`);
    }
    return element;
  });
  await settle();
  return element;
}

/** Waits for the animations, except for the endless one of the loader. */
async function settle() {
  await sleep(50);
  await Promise.allSettled(
    document
      .getAnimations()
      .filter(({ effect }) => effect?.getComputedTiming().endTime !== Infinity)
      .map(animation => animation.finished)
  );
}

function getRect(element: Element) {
  return element.getBoundingClientRect();
}

describe('Toaster in a browser', () => {
  beforeEach(async () => {
    toastState.reset();
    await moveMouse({ x: 5, y: 5 });
  });

  describe('heights', () => {
    it('should fit the content of the toast', async () => {
      await setup();

      toast('Short');
      const short = getRect(await getToast('Short')).height;
      toast('Long', { description: LONG_TEXT });
      const long = await getToast('Long');

      expect(getRect(long).height).toBeGreaterThan(short + 50);
      expect(long.scrollHeight).toBeLessThanOrEqual(long.clientHeight + 1);
    });

    it('should follow the content of an updated toast', async () => {
      await setup();

      const id = toast('Updated');
      const element = await getToast('Updated');
      const { height } = getRect(element);
      toast('Updated', { id, description: LONG_TEXT });
      await settle();

      expect(getRect(element).height).toBeGreaterThan(height + 50);
      expect(element.scrollHeight).toBeLessThanOrEqual(
        element.clientHeight + 1
      );
    });
  });

  describe('growing content', () => {
    it('should move the other toasts when the content grows', async () => {
      contentHeight.set(40);
      await setup();

      toast('Back');
      toast.custom(GrowingContent);
      const front = await getToast('Growing');
      const back = await getToast('Back');
      await moveMouse(getCenter(front));
      await vi.waitFor(() => expect(front.dataset['expanded']).toBe('true'));
      contentHeight.set(200);

      await vi.waitFor(() => {
        expect(getRect(front).height).toBeCloseTo(200, 0);
        expect(getRect(back).bottom).toBeLessThan(getRect(front).top);
      });
    });
  });

  describe('focus', () => {
    it('should not focus the toasts that are not visible', async () => {
      await setup();

      toast('Hidden', { action: { label: 'Undo', onClick: vi.fn() } });
      for (const text of ['Third', 'Second', 'First']) toast(text);
      const hidden = await getToast('Hidden');
      hidden.focus();
      hidden.querySelector('button')?.focus();

      expect(hidden.contains(document.activeElement)).toBe(false);
    });

    it('should not pause the timer of a toast that is clicked', async () => {
      await setup();

      toast('Clicked', { duration: 1000 });
      await clickAt(getCenter(await getToast('Clicked')));
      await moveMouse({ x: 5, y: 5 });

      await vi.waitFor(
        () => expect(findToast('Clicked')).toBeUndefined(),
        3000
      );
    });
  });

  describe('cancel button', () => {
    it.each([
      { theme: 'light', invert: false, background: 'rgba(0, 0, 0, 0.08)' },
      { theme: 'light', invert: true, background: 'rgba(255, 255, 255, 0.3)' },
      { theme: 'dark', invert: false, background: 'rgba(255, 255, 255, 0.3)' },
      { theme: 'dark', invert: true, background: 'rgba(0, 0, 0, 0.08)' },
    ] as const)(
      'should contrast with the toast ($theme, invert: $invert)',
      async ({ theme, invert, background }) => {
        await setup({ theme });

        toast('Cancel', { invert, cancel: { label: 'Cancel' } });
        const button = (await getToast('Cancel')).querySelector('button');

        expect(getComputedStyle(button as Element).backgroundColor).toBe(
          background
        );
      }
    );
  });

  describe('stacking', () => {
    it('should expand the toasts without overlaps on hover', async () => {
      await setup({ gap: 20 });

      toast('Back');
      toast('Middle', { description: LONG_TEXT });
      toast('Front');
      const front = await getToast('Front');
      const middle = await getToast('Middle');
      const back = await getToast('Back');

      expect(getRect(middle).height).toBeCloseTo(getRect(front).height, -1);
      expect(getRect(front).top - getRect(middle).top).toBeLessThan(30);

      await moveMouse(getCenter(front));
      await vi.waitFor(() => expect(front.dataset['expanded']).toBe('true'));
      await settle();

      const gaps = [
        getRect(front).top - getRect(middle).bottom,
        getRect(middle).top - getRect(back).bottom,
      ];
      for (const gap of gaps) expect(Math.abs(gap - 20)).toBeLessThan(2);

      await moveMouse({ x: 5, y: 5 });
      await vi.waitFor(() => expect(front.dataset['expanded']).toBe('false'));
    });

    it.each([
      { name: 'not dismissible', options: { dismissible: false } },
      { name: 'loading', options: { type: 'loading' } },
    ] as const)(
      'should collapse after dragging out of a toast that is $name',
      async ({ options }) => {
        await setup();

        for (const message of ['Back', 'Front']) {
          toastState.create({ message, ...options });
        }
        const front = await getToast('Front');
        const title = front.querySelector('[data-title]') as HTMLElement;
        await moveMouse(getCenter(title));
        await vi.waitFor(() => expect(front.dataset['expanded']).toBe('true'));
        await dragWithMouse(getCenter(title), { x: -500, y: -400 });

        await vi.waitFor(() => expect(front.dataset['expanded']).toBe('false'));
      }
    );

    it('should keep the toast at the offset of the toaster', async () => {
      await setup();

      toast('Placed');
      const { right, bottom } = getRect(await getToast('Placed'));

      expect(document.documentElement.clientWidth - right).toBeCloseTo(32, 0);
      expect(window.innerHeight - bottom).toBeCloseTo(32, 0);
    });
  });

  describe.each([
    ['mouse', dragWithMouse],
    ['touch', dragWithTouch],
  ])('swipe with %s', (_, drag) => {
    it('should close the toast', async () => {
      await setup();
      const onDismiss = vi.fn();

      toast('Swiped', { onDismiss });
      await drag(getCenter(await getToast('Swiped')), { x: 120, y: 0 });

      await vi.waitFor(() => expect(findToast('Swiped')).toBeUndefined());
      expect(onDismiss).toHaveBeenCalledOnce();
    });

    it('should not close the toast in other directions', async () => {
      await setup();

      toast('Kept');
      const element = await getToast('Kept');
      const { left } = getRect(element);
      await drag(getCenter(element), { x: -120, y: 0 });
      await settle();

      expect(element.dataset['removed']).toBe('false');
      expect(getRect(element).left).toBeCloseTo(left, 0);
    });

    it('should close the toast after a swipe that did not', async () => {
      await setup();

      toast('Retried');
      const element = await getToast('Retried');
      const text = element.querySelector('[data-title]') as HTMLElement;
      await drag(getCenter(text), { x: -120, y: 0 });
      await settle();
      await drag(getCenter(text), { x: 120, y: 0 });

      await vi.waitFor(() => expect(findToast('Retried')).toBeUndefined());
    });
  });

  describe('dialogs', () => {
    it('should show the toasts over a dialog of the CDK', async () => {
      const { host } = await setup();
      const onClick = vi.fn();

      toast('Before');
      const before = await getToast('Before');
      TestBed.inject(Dialog).open(DialogContent);
      await settle();
      expect(isOnTop(before)).toBe(false);

      toast('After', { action: { label: 'Undo', onClick } });
      const after = await getToast('After');
      expect(isOnTop(after)).toBe(true);
      expect(host.closest('[aria-hidden="true"]')).not.toBeNull();
      expect(after.closest('[aria-hidden="true"]')).toBeNull();

      const action = after.querySelector('[data-button]') as HTMLElement;
      await clickAt(getCenter(action));
      await vi.waitFor(() => expect(onClick).toHaveBeenCalledOnce());
      expect(document.querySelector('cdk-dialog-container')).not.toBeNull();

      TestBed.inject(Dialog).closeAll();
    });

    it('should show the toasts in a native modal dialog', async () => {
      const { fixture } = await render(NativeDialogHost);
      const { dialog } = fixture.componentInstance as NativeDialogHost;
      dialog().nativeElement.showModal();

      toast('Outside', { position: 'top-left' });
      toast('Inside', { toasterId: 'dialog' });

      expect(isOnTop(await getToast('Outside'))).toBe(false);
      expect(isOnTop(await getToast('Inside'))).toBe(true);
    });
  });
});
