import { Component, input } from '@angular/core';
import { NgxSonnerToaster, ToasterProps, toast } from 'ngx-sonner';

type ToastFn = (t: typeof toast) => void;

export type ToasterHostInputs = {
  callback: ToastFn;
  dir?: ToasterProps['dir'];
  theme?: ToasterProps['theme'];
  closeButton?: ToasterProps['closeButton'];
  duration?: ToasterProps['duration'];
  toastOptions?: ToasterProps['toastOptions'];
  containerAriaLabel?: string;
  gap?: ToasterProps['gap'];
  swipeDirections?: ToasterProps['swipeDirections'];
  appendToBody?: ToasterProps['appendToBody'];
  hotKey?: ToasterProps['hotkey'];
};

@Component({
  selector: 'ngx-sonner-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster
      [dir]="dir()"
      [theme]="theme()"
      [closeButton]="closeButton()"
      [duration]="duration()"
      [toastOptions]="toastOptions()"
      [containerAriaLabel]="containerAriaLabel()"
      [gap]="gap()"
      [swipeDirections]="swipeDirections()"
      [appendToBody]="appendToBody()"
      [hotKey]="hotKey()">
      <ng-template #successIcon><b class="custom-success"></b></ng-template>
    </ngx-sonner-toaster>
    <button data-testid="trigger" (click)="onClick()">Trigger</button>
  `,
})
export class ToasterHost {
  readonly callback = input.required<ToasterHostInputs['callback']>();
  readonly dir = input<ToasterProps['dir']>('auto');
  readonly theme = input<ToasterProps['theme']>('light');
  readonly closeButton = input<ToasterProps['closeButton']>(false);
  readonly duration = input<ToasterProps['duration']>(4000);
  readonly toastOptions = input<ToasterProps['toastOptions']>({});
  readonly containerAriaLabel = input<string>();
  readonly gap = input<ToasterProps['gap']>(14);
  readonly swipeDirections = input<ToasterProps['swipeDirections']>();
  readonly appendToBody = input<ToasterProps['appendToBody']>(true);
  readonly hotKey = input<ToasterProps['hotkey']>(['altKey', 'KeyT']);

  onClick() {
    this.callback()(toast);
  }
}
