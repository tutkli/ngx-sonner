import { booleanAttribute, Component, input, Input, Type } from '@angular/core';
import { ExternalToast, toast } from 'ngx-sonner';
import { sleep } from '../testing/render';
import { renderToaster } from '../testing/toaster-host';
import { toastState } from './state';

@Component({
  selector: 'ngx-sonner-event-test',
  template: `
    <i class="event">{{ name() }}{{ urgent() ? '!' : '' }}</i>
  `,
})
class EventContent {
  readonly name = input('');
  readonly urgent = input(false, { transform: booleanAttribute });
  readonly notAnInput = 1;
}

@Component({
  selector: 'ngx-sonner-plain-test',
  template: '<i class="plain"></i>',
})
class PlainContent {}

@Component({
  selector: 'ngx-sonner-decorator-test',
  template: '<i class="decorator">{{ name }}</i>',
})
class DecoratorContent {
  // eslint-disable-next-line @angular-eslint/prefer-signals
  @Input() name = '';
}

describe('component inputs', () => {
  beforeEach(() => {
    toastState.reset();
  });

  it('should be typed', () => {
    toast.custom(EventContent, { inputs: { name: 'Louvre', urgent: '' } });
    toast(EventContent, { inputs: { name: 'Louvre' } });
    // @ts-expect-error the type of the input is not valid
    toast.custom(EventContent, { inputs: { name: 1 } });
    // @ts-expect-error the input does not exist
    toast.success(EventContent, { inputs: { title: 'Louvre' } });
    // @ts-expect-error the member is not an input
    toast(EventContent, { inputs: { notAnInput: 1 } });
  });

  it('should not be checked when they are not known', () => {
    const show = (content: string | Type<unknown>, options?: ExternalToast) =>
      toast(content, options);

    show(EventContent, { inputs: { name: 'Louvre' } });
    toast.custom(DecoratorContent, { inputs: { name: 'Louvre' } });
    expect(toast.getToasts()).toHaveLength(2);
  });

  it('should be set only in the main component', async () => {
    const { query } = await renderToaster();
    const onError = vi.spyOn(console, 'error');

    toast(EventContent, {
      inputs: { name: 'Louvre', urgent: true },
      icon: PlainContent,
      description: PlainContent,
    });
    await sleep(50);

    expect(query('.event')?.textContent).toBe('Louvre!');
    expect(document.querySelectorAll('.plain')).toHaveLength(2);
    expect(onError).not.toHaveBeenCalled();
    onError.mockRestore();
  });

  it('should be kept only for the same component', async () => {
    const { query } = await renderToaster();
    const onError = vi.spyOn(console, 'error');

    const id = toast.custom(EventContent, { inputs: { name: 'Louvre' } });
    await sleep(50);
    toast.custom(EventContent, { id });
    await sleep(50);
    expect(query('.event')?.textContent).toBe('Louvre');

    toast.custom(PlainContent, { id });
    await sleep(50);
    expect(query('.plain')).not.toBeNull();
    expect(onError).not.toHaveBeenCalled();
    onError.mockRestore();
  });

  it('should be set in the components of a promise', async () => {
    const { query } = await renderToaster();

    toast.promise(Promise.resolve(), {
      loading: 'Loading',
      success: EventContent,
      inputs: { name: 'Louvre' },
    });

    await vi.waitFor(() => expect(query('.event')?.textContent).toBe('Louvre'));
  });
});
