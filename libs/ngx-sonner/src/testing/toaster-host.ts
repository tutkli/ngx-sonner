import { Component, input } from '@angular/core';
import {
  NgxSonnerToaster,
  provideSonner,
  SonnerConfig,
  toast,
} from 'ngx-sonner';
import { render } from './render';

type ToastFn = (t: typeof toast) => void;

export type ToasterHostOptions = SonnerConfig & { callback?: ToastFn };

@Component({
  selector: 'ngx-sonner-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster>
      <ng-template #successIcon><b class="custom-success"></b></ng-template>
    </ngx-sonner-toaster>
    <button data-testid="trigger" (click)="callback()(toast)">Trigger</button>
  `,
})
class ToasterHost {
  readonly callback = input.required<ToastFn>();

  protected readonly toast = toast;
}

/** Renders a toaster with the options, and a button that runs the callback. */
export function renderToaster({
  callback = () => undefined,
  ...config
}: ToasterHostOptions = {}) {
  return render(ToasterHost, {
    inputs: { callback },
    providers: [provideSonner(config)],
  });
}
