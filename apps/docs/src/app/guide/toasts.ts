import { Component } from '@angular/core';
import { toast } from 'ngx-sonner';
import { CodeBlock } from '../code-block';
import { Example, Examples } from '../examples';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';

@Component({
  selector: 'docs-toasts-page',
  imports: [CodeBlock, Examples, GuidePage, GuideSection],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="Types">
        <p>
          The second argument has the options of the toast, which are the same
          for all the types.
        </p>
        <docs-examples [examples]="types" />
      </docs-guide-section>

      <docs-guide-section heading="Buttons">
        <p>
          The buttons close the toast after calling <code>onClick</code>. Call
          <code>event.preventDefault()</code> in it to keep the toast open.
        </p>
        <docs-examples [examples]="buttons" />
      </docs-guide-section>

      <docs-guide-section heading="Promises">
        <p>
          The toast starts as loading and is updated when the promise settles.
          The messages can be functions that receive the result or the error,
          and they can be async. To set other options depending on the result,
          return an object with the message and the options.
        </p>
        <docs-examples [examples]="promises" />
      </docs-guide-section>

      <docs-guide-section heading="Update a toast">
        <p>
          Call <code>toast()</code> with the <code>id</code> of an open toast.
          The options that you leave out do not change. A loading toast stays
          open until you update it or dismiss it, unless it has its own
          <code>duration</code>.
        </p>
        <docs-examples [examples]="updates" />
      </docs-guide-section>

      <docs-guide-section heading="Duration">
        <p>
          The toasts close after 4 seconds. The time stops while the toasts are
          hovered, pressed or focused with the keyboard, and while the page is
          hidden.
        </p>
        <docs-examples [examples]="durations" />
      </docs-guide-section>

      <docs-guide-section heading="Close a toast">
        <p>
          <code>toast.dismiss()</code> closes the toast with that
          <code>id</code>, or all of them without it.
        </p>
        <docs-examples [examples]="dismissals" />
      </docs-guide-section>

      <docs-guide-section heading="Callbacks">
        <p>
          <code>onDismiss</code> is called when the user closes the toast with
          the close button or by swiping it, and when a component inside it
          calls <code>ToastRef.dismiss()</code>. It is not called by
          <code>toast.dismiss()</code>. <code>onAutoClose</code> is called when
          the duration ends.
        </p>
        <docs-code-block [code]="callbacks" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Position">
        <p>A toast can have its own position, without moving the others.</p>
        <docs-examples [examples]="positions" />
      </docs-guide-section>

      <docs-guide-section heading="Get the open toasts">
        <p>
          <code>toast.getToasts()</code> reads a signal, so you can use it in a
          <code>computed</code>, an <code>effect</code> or a template.
        </p>
        <docs-code-block [code]="openToasts" language="typescript" />
      </docs-guide-section>
    </docs-guide-page>
  `,
})
export class ToastsPage {
  protected readonly types: Example[] = [
    {
      name: 'Default',
      code: `toast('Event has been created');`,
      run: () => toast('Event has been created'),
    },
    {
      name: 'Description',
      code: `toast('Event has been created', {
  description: 'Monday, January 3rd at 6:00pm',
});`,
      run: () =>
        toast('Event has been created', {
          description: 'Monday, January 3rd at 6:00pm',
        }),
    },
    {
      name: 'Success',
      code: `toast.success('Event has been created');`,
      run: () => toast.success('Event has been created'),
    },
    {
      name: 'Info',
      code: `toast.info('Event has new information');`,
      run: () => toast.info('Event has new information'),
    },
    {
      name: 'Warning',
      code: `toast.warning('Event has warnings');`,
      run: () => toast.warning('Event has warnings'),
    },
    {
      name: 'Error',
      code: `toast.error('Event has not been created');`,
      run: () => toast.error('Event has not been created'),
    },
    {
      name: 'Loading',
      code: `toast.loading('Loading data', { duration: 3000 });`,
      run: () => toast.loading('Loading data', { duration: 3000 }),
    },
  ];

  protected readonly buttons: Example[] = [
    {
      name: 'Action',
      code: `toast('Event has been deleted', {
  action: {
    label: 'Undo',
    onClick: () => toast('Event has been restored'),
  },
});`,
      run: () =>
        toast('Event has been deleted', {
          action: {
            label: 'Undo',
            onClick: () => toast('Event has been restored'),
          },
        }),
    },
    {
      name: 'Cancel',
      code: `toast('The event will be deleted', {
  cancel: { label: 'Cancel' },
});`,
      run: () =>
        toast('The event will be deleted', { cancel: { label: 'Cancel' } }),
    },
    {
      name: 'Close button',
      code: `toast('Event has been created', { closeButton: true });`,
      run: () => toast('Event has been created', { closeButton: true }),
    },
  ];

  protected readonly promises: Example[] = [
    {
      name: 'Success',
      code: `toast.promise(this.saveEvent(), {
  loading: 'Saving...',
  success: event => \`\${event.name} has been saved\`,
  error: 'It could not be saved',
});`,
      run: () =>
        toast.promise(this.saveEvent(), {
          loading: 'Saving...',
          success: event => `${event.name} has been saved`,
          error: 'It could not be saved',
        }),
    },
    {
      name: 'Error with options',
      code: `toast.promise(this.saveEvent(), {
  loading: 'Saving...',
  success: 'Saved',
  error: error => ({
    message: 'It could not be saved',
    description: \`\${error}\`,
    duration: 10000,
  }),
});`,
      run: () =>
        toast.promise(this.failToSaveEvent(), {
          loading: 'Saving...',
          success: 'Saved',
          error: error => ({
            message: 'It could not be saved',
            description: `${error}`,
            duration: 10000,
          }),
        }),
    },
  ];

  protected readonly updates: Example[] = [
    {
      name: 'Update',
      code: `const id = toast.loading('Loading data');

toast.success('Data loaded', { id });`,
      run: () => {
        const id = toast.loading('Loading data');
        setTimeout(() => toast.success('Data loaded', { id }), 2000);
      },
    },
  ];

  protected readonly durations: Example[] = [
    {
      name: '10 seconds',
      code: `toast('Event has been created', { duration: 10000 });`,
      run: () => toast('Event has been created', { duration: 10000 }),
    },
    {
      name: 'Persistent',
      code: `toast('Event has been created', { duration: Infinity });`,
      run: () =>
        toast('Event has been created', {
          duration: Infinity,
          closeButton: true,
        }),
    },
  ];

  protected readonly dismissals: Example[] = [
    {
      name: 'One toast',
      code: `const id = toast('Event has been created');

toast.dismiss(id);`,
      run: () => {
        const id = toast('Event has been created');
        setTimeout(() => toast.dismiss(id), 1000);
      },
    },
    {
      name: 'All toasts',
      code: `toast.dismiss();`,
      run: () => toast.dismiss(),
    },
  ];

  protected readonly positions: Example[] = [
    {
      name: 'top-center',
      code: `toast('Event has been created', { position: 'top-center' });`,
      run: () => toast('Event has been created', { position: 'top-center' }),
    },
    {
      name: 'bottom-left',
      code: `toast('Event has been created', { position: 'bottom-left' });`,
      run: () => toast('Event has been created', { position: 'bottom-left' }),
    },
  ];

  protected readonly callbacks = `toast('Event has been created', {
  onDismiss: t => console.log(\`The user closed the toast \${t.id}\`),
  onAutoClose: t => console.log(\`The toast \${t.id} closed by itself\`),
});`;

  protected readonly openToasts = `openToasts = computed(() => toast.getToasts().length);`;

  private saveEvent() {
    return new Promise<{ name: string }>(resolve =>
      setTimeout(() => resolve({ name: 'Louvre Museum' }), 1500)
    );
  }

  private failToSaveEvent() {
    return new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error('No connection')), 1500)
    );
  }
}
