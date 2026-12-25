import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgxSonnerToaster, ToasterProps, toast } from 'ngx-sonner';

type ToastFn = (t: typeof toast) => void;

export type ToastTestInputs = {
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
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToasterTestComponent {
  callback = input.required<ToastTestInputs['callback']>();
  dir = input<ToasterProps['dir']>('auto');
  theme = input<ToasterProps['theme']>('light');
  closeButton = input<ToasterProps['closeButton']>(false);
  duration = input<ToasterProps['duration']>(4000);
  toastOptions = input<ToasterProps['toastOptions']>({});
  containerAriaLabel = input<string>();
  gap = input<ToasterProps['gap']>(14);
  swipeDirections = input<ToasterProps['swipeDirections']>();
  appendToBody = input<ToasterProps['appendToBody']>(true);
  hotKey = input<ToasterProps['hotkey']>(['altKey', 'KeyT']);

  onClick() {
    this.callback()(toast);
  }
}
