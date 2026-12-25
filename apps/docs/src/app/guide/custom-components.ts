import { Component } from '@angular/core';
import { toast } from 'ngx-sonner';
import { CodeBlock } from '../code-block';
import { Example, Examples } from '../examples';
import { CustomToast } from '../home/custom-toast';
import { HeadlessToast } from '../home/headless-toast';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';

@Component({
  selector: 'docs-custom-components-page',
  imports: [CodeBlock, Examples, GuidePage, GuideSection],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="Render a component">
        <p>
          Pass a component instead of the message to keep the default styles, or
          use <code>toast.custom()</code> to render only your component. The
          swipe, the duration and the position work in both.
        </p>
        <docs-examples [examples]="components" />
        <p>
          <code>description</code> and <code>icon</code> also accept a
          component, which does not receive inputs.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="Inputs">
        <p>
          Set the inputs of the component with <code>inputs</code>. The names
          and the types of the signal inputs are checked. They can be functions,
          to react to what happens inside the toast.
        </p>
        <docs-code-block [code]="inputs" language="typescript" />
        <p>
          A required input that is missing is not reported. The inputs of a
          component without signal inputs are not checked. If a component mixes
          them with <code>&#64;Input()</code>, or its inputs have an alias,
          those are rejected and need a cast.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="Close the toast from the component">
        <p>
          Inject <code>ToastRef</code> in any component rendered inside a toast.
          Its <code>dismiss()</code> method closes the toast and calls
          <code>onDismiss</code>, and its <code>id</code> lets you update it.
        </p>
        <docs-code-block [code]="toastRef" language="typescript" />
      </docs-guide-section>
    </docs-guide-page>
  `,
})
export class CustomComponentsPage {
  protected readonly components: Example[] = [
    {
      name: 'Default styles',
      code: `toast(CustomToast);`,
      run: () => toast(CustomToast),
    },
    {
      name: 'Without styles',
      code: `toast.custom(EventToast, {
  inputs: { eventName: 'Louvre Museum' },
});`,
      run: () =>
        toast.custom(HeadlessToast, { inputs: { eventName: 'Louvre Museum' } }),
    },
  ];

  protected readonly inputs = `toast.custom(EventToast, {
  inputs: {
    eventName: 'Louvre Museum',
    onRevert: () => this.restoreEvent(),
  },
  onDismiss: () => console.log('Closed'),
});`;

  protected readonly toastRef = `import { Component, inject, input } from '@angular/core';
import { ToastRef } from 'ngx-sonner';

@Component({
  selector: 'app-event-toast',
  template: \`
    <p>{{ eventName() }} has been deleted</p>
    <button (click)="revert()">Revert</button>
    <button (click)="toastRef.dismiss()">Close</button>
  \`,
})
export class EventToast {
  protected readonly toastRef = inject(ToastRef);

  readonly eventName = input.required<string>();
  readonly onRevert = input.required<() => void>();

  protected revert() {
    this.onRevert()();
    this.toastRef.dismiss();
  }
}`;
}
