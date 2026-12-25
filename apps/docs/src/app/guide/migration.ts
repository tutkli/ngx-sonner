import { Clipboard } from '@angular/cdk/clipboard';
import { Component, inject } from '@angular/core';
import { toast } from 'ngx-sonner';
import { CodeBlock } from '../code-block';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';
import { migrationPrompt } from './migration-prompt';
import { Option, OptionsTable } from './options-table';

@Component({
  selector: 'docs-migration-page',
  imports: [CodeBlock, GuidePage, GuideSection, OptionsTable],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="Before you start">
        <p>
          Version 4 needs Angular 22 or later, so update Angular first. This
          page covers the changes since version 3.1. If you come from 3.2, you
          already have some of them.
        </p>
        <docs-code-block [code]="install" language="bash" />
      </docs-guide-section>

      <docs-guide-section heading="Migrate with an agent">
        <p>
          Give this prompt to your coding agent, in the folder of your project.
          It has all the changes of this page, and asks the agent to verify them
          and to tell you what to review.
        </p>
        <button class="button" (click)="copyPrompt()">Copy the prompt</button>
        <details>
          <summary>Read the prompt</summary>
          <docs-code-block [code]="prompt" language="plaintext" />
        </details>
      </docs-guide-section>

      <docs-guide-section heading="Toaster inputs">
        <p>
          <code>offset</code>, <code>hotKey</code>, <code>dir</code>,
          <code>invert</code> and <code>containerAriaLabel</code> are no longer
          inputs. Set them with <code>provideSonner()</code>, in the providers
          of the application, or in those of a component to configure only the
          toasters inside it. The other inputs do not change.
        </p>
        <docs-code-block [code]="toasterBefore" language="xml" />
        <docs-code-block [code]="toasterAfter" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Component inputs">
        <p>
          <code>componentProps</code> is now <code>inputs</code>, and the signal
          inputs are type-checked. The components used as <code>icon</code> or
          <code>description</code> no longer receive them, which is not an error
          if the message is a text.
        </p>
        <docs-code-block [code]="inputs" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Icons">
        <p>
          The attributes such as <code>success-icon</code> are replaced with
          templates. The build does not fail if you leave them, but the default
          icons are shown.
        </p>
        <docs-code-block [code]="icons" language="xml" />
      </docs-guide-section>

      <docs-guide-section heading="Removed exports and options">
        <docs-options-table [options]="removed" />
      </docs-guide-section>

      <docs-guide-section heading="Styles and tests">
        <p>
          The toasts are now rendered at the end of the body, so that they can
          be used over the dialogs. The build does not detect what depends on
          the previous structure:
        </p>
        <ul>
          <li>
            Set the <code>--ngx-sonner-*</code> variables on
            <code>:root</code> or <code>body</code>, not on the toaster or the
            elements around it.
          </li>
          <li>
            Style the toasts from the global styles, without selectors that
            start from your components.
          </li>
          <li>
            In the tests, look for the toasts in <code>document.body</code>, and
            wait 200 ms after closing them.
          </li>
        </ul>
        <p>
          Set <code>appendToBody</code> to <code>false</code> to keep them
          inside the toaster. These selectors and variables also change:
        </p>
        <docs-options-table [options]="selectors" />
      </docs-guide-section>

      <docs-guide-section heading="Behavior changes">
        <ul>
          <li>
            <code>toast.loading()</code> stays open until you update it or
            dismiss it, unless it has a <code>duration</code>.
          </li>
          <li>
            <code>toast.dismiss()</code> plays the exit animation, so the toast
            stays in the DOM for 200 ms.
          </li>
          <li>
            <code>style</code> is applied in the options of a toast and in
            <code>toastOptions</code>, also over <code>richColors</code>.
            Version 3.1 ignored it.
          </li>
          <li>
            The parts of an <code>unstyled</code> toast do not have the default
            styles, which version 3.1 kept in the title, the description and the
            buttons.
          </li>
          <li>
            <code>actionButtonStyle</code> and <code>cancelButtonStyle</code> of
            a toast override those of <code>toastOptions</code>.
          </li>
          <li>
            The toasts can also be swiped to the sides if they are next to them,
            and a slow swipe has to move them 45px instead of 20px.
          </li>
          <li>
            The toasts created before the toaster is rendered are shown once it
            is.
          </li>
          <li>
            A promise resolved with an <code>Error</code> shows the
            <code>error</code> message.
          </li>
          <li>
            The vertical offset on mobile is 16px instead of 20px. Change it
            with
            <code>mobileOffset</code>.
          </li>
          <li>
            Screen readers announce the toasts through the region that contains
            them. A toast only has a role, <code>alert</code>, if it is
            <code>important</code>.
          </li>
        </ul>
      </docs-guide-section>
    </docs-guide-page>
  `,
  styles: `
    details {
      margin-top: 16px;
      font-size: 14px;
    }

    summary {
      cursor: pointer;
    }
  `,
})
export class MigrationPage {
  private readonly clipboard = inject(Clipboard);

  protected readonly prompt = migrationPrompt;

  protected readonly install = `npm install ngx-sonner@4`;

  protected readonly toasterBefore = `<!-- Version 3 -->
<ngx-sonner-toaster
  position="top-center"
  offset="80px"
  [hotKey]="['KeyC']" />

<!-- Version 4 -->
<ngx-sonner-toaster position="top-center" />`;

  protected readonly toasterAfter = `bootstrapApplication(App, {
  providers: [provideSonner({ offset: '80px', hotKey: ['KeyC'] })],
});`;

  protected readonly inputs = `// Version 3
toast.custom(EventToast, { componentProps: { eventName: 'Louvre' } });

// Version 4
toast.custom(EventToast, { inputs: { eventName: 'Louvre' } });`;

  protected readonly icons = `<!-- Version 3 -->
<ngx-sonner-toaster>
  <app-check-icon success-icon />
</ngx-sonner-toaster>

<!-- Version 4 -->
<ngx-sonner-toaster>
  <ng-template #successIcon><app-check-icon /></ng-template>
</ngx-sonner-toaster>`;

  protected readonly removed: Option[] = [
    {
      name: 'delete',
      description: 'Option of a toast. Use toast.dismiss(id).',
    },
    {
      name: 'toastState',
      description:
        'Use the functions of toast, toast.dismiss() to close all the toasts, and toast.getToasts() to read the open ones.',
    },
    {
      name: 'ToasterProps',
      description:
        'Use SonnerConfig, where every option is optional and hotkey is hotKey.',
    },
    {
      name: 'HeightT, ToastToDismiss, ToastProps',
      description: 'Internal types, without a replacement.',
    },
  ];

  protected readonly selectors: Option[] = [
    {
      name: 'ngx-sonner-toast',
      description: 'Use [data-sonner-toast].',
    },
    {
      name: '[data-rich-colors]',
      description:
        'It is set on each toast instead of on the list. Start your selectors with [data-sonner-toaster] to override the colors of the library.',
    },
    {
      name: '--offset, --mobile-offset',
      description:
        'One for each side, such as --offset-top. Use offset and mobileOffset instead.',
    },
    {
      name: '--swipe-amount',
      description: 'Split into --swipe-amount-x and --swipe-amount-y.',
    },
    {
      name: `[role='status']`,
      description: 'The toasts no longer have it. Use [data-sonner-toast].',
    },
  ];

  protected copyPrompt() {
    if (this.clipboard.copy(this.prompt)) {
      toast.success('The prompt has been copied');
    } else {
      toast.error('The prompt could not be copied');
    }
  }
}
