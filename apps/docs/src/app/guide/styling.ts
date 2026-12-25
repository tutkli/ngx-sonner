import { Component } from '@angular/core';
import { toast } from 'ngx-sonner';
import { CodeBlock } from '../code-block';
import { Example, Examples } from '../examples';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';

@Component({
  selector: 'docs-styling-page',
  imports: [CodeBlock, Examples, GuidePage, GuideSection],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="Classes and styles">
        <p>
          Set them in <code>toastOptions</code> for all the toasts, or in the
          options of a toast.
        </p>
        <docs-code-block [code]="toastOptions" language="typescript" />
        <docs-examples [examples]="styles" />
        <p>
          The toasts are rendered outside your components, so the classes have
          to be in the global styles.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="CSS variables">
        <p>
          Override the default look with the
          <code>--ngx-sonner-*</code> variables. Set them on
          <code>:root</code> or <code>body</code>, because the toasts are
          rendered at the end of the body and do not inherit from the elements
          around the toaster.
        </p>
        <docs-code-block [code]="variables" language="css" />
        <p>
          The colors of the types, used with <code>richColors</code>, follow the
          same pattern: replace <code>success</code> with <code>info</code>,
          <code>warning</code> or <code>error</code>. The variables of the dark
          theme start with <code>--ngx-sonner-toast-dark-</code>.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="Tailwind CSS">
        <p>
          Use <code>unstyled</code> to remove the default styles, and
          <code>classes</code> to style each part.
        </p>
        <docs-code-block [code]="tailwind" language="typescript" />
        <p>
          <code>classes</code> also has a key for each type of toast, applied to
          the whole toast.
        </p>
        <docs-code-block [code]="tailwindTypes" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Inverted colors">
        <p>
          Use <code>invert</code> to show dark toasts in the light theme and
          vice versa. It can also be set in <code>provideSonner()</code>.
        </p>
        <docs-examples [examples]="inverted" />
      </docs-guide-section>
    </docs-guide-page>
  `,
})
export class StylingPage {
  protected readonly styles: Example[] = [
    {
      name: 'Style',
      code: `toast('Event has been created', {
  style: { background: 'lavender' },
});`,
      run: () =>
        toast('Event has been created', { style: { background: 'lavender' } }),
    },
  ];

  protected readonly inverted: Example[] = [
    {
      name: 'Invert',
      code: `toast('Event has been created', { invert: true });`,
      run: () => toast('Event has been created', { invert: true }),
    },
  ];

  protected readonly toastOptions = `provideSonner({
  toastOptions: {
    class: 'my-toast',
    descriptionClass: 'my-toast-description',
  },
});`;

  protected readonly variables = `:root {
  --ngx-sonner-border-radius: 4px;
  --ngx-sonner-font-family: 'Inter', sans-serif;

  --ngx-sonner-toast-normal-background: #fafafa;
  --ngx-sonner-toast-normal-border-color: #ddd;
  --ngx-sonner-toast-normal-color: #222;

  --ngx-sonner-toast-success-background: #e6f9ed;
  --ngx-sonner-toast-success-border: #b7ebc8;
  --ngx-sonner-toast-success-color: #0b6b2e;
}`;

  protected readonly tailwind = `provideSonner({
  toastOptions: {
    unstyled: true,
    classes: {
      toast: 'flex gap-2 rounded-md bg-white p-4 shadow-lg',
      title: 'font-medium',
      description: 'text-sm text-zinc-500',
      actionButton: 'text-blue-600',
      cancelButton: 'text-zinc-600',
      closeButton: 'text-zinc-400',
      icon: 'text-zinc-400',
      content: 'grow',
    },
  },
});`;

  protected readonly tailwindTypes = `classes: {
  error: 'text-red-600',
  success: 'text-green-600',
  warning: 'text-yellow-600',
  info: 'text-blue-600',
}`;
}
