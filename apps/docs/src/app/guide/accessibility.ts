import { Component } from '@angular/core';
import { toast } from 'ngx-sonner';
import { CodeBlock } from '../code-block';
import { Example, Examples } from '../examples';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';

@Component({
  selector: 'docs-accessibility-page',
  imports: [CodeBlock, Examples, GuidePage, GuideSection],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="Keyboard">
        <p>
          Press <kbd>Alt</kbd> + <kbd>T</kbd> (<kbd>⌥</kbd> + <kbd>T</kbd> on
          macOS) to move the focus to the newest toasts, and
          <kbd>Escape</kbd> to collapse them. The toasts stay open while you use
          them with the keyboard, and the focus goes back to where it was when
          you leave them.
        </p>
        <docs-examples [examples]="keyboard" />
        <p>
          Change the shortcut with <code>hotKey</code>, which accepts the
          <code>event.code</code> of each key and modifiers such as
          <code>altKey</code>. An empty array disables it.
        </p>
        <docs-code-block [code]="hotKey" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Screen readers">
        <p>
          The toasts are rendered in a region that announces them politely, when
          the screen reader finishes what it is saying. Set
          <code>important</code> to interrupt it, only for messages that cannot
          wait.
        </p>
        <docs-examples [examples]="announcements" />
        <p>
          A toast disappears after a few seconds. If the user has to do
          something with it, use <code>duration: Infinity</code> or offer the
          same action in another place.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="Labels">
        <p>
          Translate the label of the region, which is
          <code>Notifications</code> followed by the shortcut, and the one of
          the close button, which is <code>Close toast</code>.
        </p>
        <docs-code-block [code]="labels" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Dialogs">
        <p>
          The toasts are rendered at the end of the body and in the top layer,
          so they can be used while a dialog such as the one of the Angular CDK
          is open.
        </p>
        <p>
          A native <code>dialog</code> opened with
          <code>showModal()</code> blocks everything outside it. To use toasts
          in it, add a toaster inside the dialog and set
          <code>appendToBody</code> to <code>false</code>.
        </p>
        <docs-code-block [code]="dialog" language="xml" />
        <docs-code-block [code]="dialogToast" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Reduced motion">
        <p>
          The animations are disabled for the users who prefer reduced motion.
        </p>
      </docs-guide-section>
    </docs-guide-page>
  `,
})
export class AccessibilityPage {
  protected readonly keyboard: Example[] = [
    {
      name: 'Show a toast',
      code: `toast('Event has been deleted', {
  action: { label: 'Undo', onClick: () => this.restoreEvent() },
  duration: 10000,
});`,
      run: () =>
        toast('Event has been deleted', {
          action: {
            label: 'Undo',
            onClick: () => toast('Event has been restored'),
          },
          duration: 10000,
        }),
    },
  ];

  protected readonly announcements: Example[] = [
    {
      name: 'Important',
      code: `toast.error('The connection has been lost', { important: true });`,
      run: () =>
        toast.error('The connection has been lost', { important: true }),
    },
  ];

  protected readonly hotKey = `provideSonner({ hotKey: ['ctrlKey', 'KeyM'] });`;

  protected readonly labels = `provideSonner({
  containerAriaLabel: 'Avisos (Alt + T)',
  toastOptions: { closeButtonAriaLabel: 'Cerrar' },
});`;

  protected readonly dialog = `<dialog>
  <ngx-sonner-toaster id="dialog" [appendToBody]="false" />
</dialog>`;

  protected readonly dialogToast = `toast('Draft saved', { toasterId: 'dialog' });`;
}
