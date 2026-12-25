import { Component } from '@angular/core';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';
import { Option, OptionsTable } from './options-table';

@Component({
  selector: 'docs-api-page',
  imports: [GuidePage, GuideSection, OptionsTable],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="toast()">
        <p>
          The functions that create a toast return its <code>id</code>. The
          message can be a text or a component.
        </p>
        <docs-options-table [options]="functions" />
      </docs-guide-section>

      <docs-guide-section heading="Toast options">
        <docs-options-table [options]="toastOptions" />
      </docs-guide-section>

      <docs-guide-section heading="Promise options">
        <p><code>toast.promise()</code> also accepts the options of a toast.</p>
        <docs-options-table [options]="promiseOptions" />
      </docs-guide-section>

      <docs-guide-section heading="provideSonner()">
        <p>
          Accepts an object with these options, or a function that returns it.
          The ones marked as inputs can also be set in the toaster.
        </p>
        <docs-options-table [options]="config" />
      </docs-guide-section>

      <docs-guide-section heading="NgxSonnerToaster">
        <p>
          Its selector is <code>ngx-sonner-toaster</code>. Besides the inputs of
          the previous section, it has these ones:
        </p>
        <docs-options-table [options]="toasterInputs" />
        <p>
          It accepts the templates <code>#loadingIcon</code>,
          <code>#successIcon</code>, <code>#errorIcon</code>,
          <code>#infoIcon</code>, <code>#warningIcon</code> and
          <code>#closeIcon</code>.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="ToastRef">
        <p>Can be injected in the components rendered inside a toast.</p>
        <docs-options-table [options]="toastRef" />
      </docs-guide-section>
    </docs-guide-page>
  `,
})
export class ApiPage {
  protected readonly functions: Option[] = [
    {
      name: 'toast(message, options?)',
      description: 'Shows a toast, or updates the one with the same id.',
    },
    {
      name: 'toast.message(), success(), info(), warning(), error(), loading()',
      description: 'Same as toast(), with the style and the icon of each type.',
    },
    {
      name: 'toast.custom(component, options?)',
      description: 'Shows a component without the default styles.',
    },
    {
      name: 'toast.promise(promise, options)',
      description:
        'Shows a loading toast that is updated when the promise, or the one returned by a function, settles.',
    },
    {
      name: 'toast.dismiss(id?)',
      description:
        'Closes a toast, or all of them without an id. It does not call onDismiss.',
    },
    {
      name: 'toast.getToasts()',
      type: 'ToastT[]',
      description: 'Returns the open toasts. It reads a signal.',
    },
  ];

  protected readonly toastOptions: Option[] = [
    {
      name: 'id',
      type: 'string | number',
      description: 'Id of the toast. With that of an open toast, updates it.',
    },
    {
      name: 'description',
      type: 'string | Type<unknown>',
      description: 'Text or component under the message.',
    },
    {
      name: 'icon',
      type: 'Type<unknown>',
      description: 'Component that replaces the icon.',
    },
    {
      name: 'inputs',
      type: 'ComponentInputs<Component>',
      description: 'Inputs of the component used as the message.',
    },
    {
      name: 'duration',
      type: 'number',
      default: 'the one of the toaster',
      description:
        'Milliseconds until the toast closes. Use Infinity to keep it open.',
    },
    {
      name: 'position',
      type: 'Position',
      default: 'the one of the toaster',
      description: 'Place where the toast is rendered.',
    },
    {
      name: 'action',
      type: '{ label: string; onClick: (event: MouseEvent) => void }',
      description: 'Primary button, which closes the toast.',
    },
    {
      name: 'cancel',
      type: '{ label: string; onClick?: (event: MouseEvent) => void }',
      description: 'Secondary button, which closes the toast.',
    },
    {
      name: 'closeButton',
      type: 'boolean',
      default: 'the one of the toaster',
      description: 'Shows the close button.',
    },
    {
      name: 'dismissible',
      type: 'boolean',
      default: 'true',
      description:
        'Whether the user can close the toast by swiping it or with the close and cancel buttons. If it is false, those buttons do nothing, and onClick of cancel is not called.',
    },
    {
      name: 'richColors',
      type: 'boolean',
      default: 'the one of the toaster',
      description: 'Makes the colors more vivid, depending on the type.',
    },
    {
      name: 'invert',
      type: 'boolean',
      default: 'the one of the toaster',
      description: 'Dark toast in the light theme and vice versa.',
    },
    {
      name: 'important',
      type: 'boolean',
      default: 'false',
      description: 'Makes screen readers announce the toast immediately.',
    },
    {
      name: 'toasterId',
      type: 'string',
      description: 'Id of the toaster that renders the toast.',
    },
    {
      name: 'onDismiss',
      type: '(toast: ToastT) => void',
      description:
        'Called when the user closes the toast or a component calls ToastRef.dismiss().',
    },
    {
      name: 'onAutoClose',
      type: '(toast: ToastT) => void',
      description: 'Called when the toast closes because its duration ended.',
    },
    {
      name: 'unstyled',
      type: 'boolean',
      default: 'false',
      description: 'Removes the default styles.',
    },
    {
      name: 'class, descriptionClass',
      type: 'string',
      description: 'Classes of the toast and its description.',
    },
    {
      name: 'classes',
      type: 'ToastClassnames',
      description: 'Classes of each part of the toast and of each type.',
    },
    {
      name: 'style',
      type: 'Record<string, unknown>',
      description: 'Styles of the toast.',
    },
    {
      name: 'actionButtonStyle, cancelButtonStyle',
      type: 'string',
      description: 'Styles of the buttons.',
    },
  ];

  protected readonly promiseOptions: Option[] = [
    {
      name: 'loading',
      type: 'string | Type<unknown>',
      description: 'Message while the promise is pending.',
    },
    {
      name: 'success, error',
      type: 'PromiseMessage',
      description:
        'Message, object with the message and the options, or function that returns any of them.',
    },
    {
      name: 'description',
      type: 'string | Type<unknown> | ((data: unknown) => ...)',
      description:
        'A function is called with the result or the error when the promise settles.',
    },
    {
      name: 'finally',
      type: '() => void | Promise<void>',
      description: 'Called when the promise settles.',
    },
  ];

  protected readonly config: Option[] = [
    {
      name: 'theme',
      type: `'light' | 'dark' | 'system'`,
      default: `'light'`,
      description: 'Input. Theme of the toasts.',
    },
    {
      name: 'position',
      type: 'Position',
      default: `'bottom-right'`,
      description: 'Input. Place where the toasts are rendered.',
    },
    {
      name: 'expand',
      type: 'boolean',
      default: 'false',
      description: 'Input. Keeps the toasts expanded.',
    },
    {
      name: 'richColors',
      type: 'boolean',
      default: 'false',
      description: 'Input. Makes the colors more vivid, depending on the type.',
    },
    {
      name: 'closeButton',
      type: 'boolean',
      default: 'false',
      description: 'Input. Adds a close button to the toasts.',
    },
    {
      name: 'duration',
      type: 'number',
      default: '4000',
      description: 'Input. Milliseconds until the toasts close.',
    },
    {
      name: 'visibleToasts',
      type: 'number',
      default: '3',
      description: 'Input. Number of toasts that are visible at once.',
    },
    {
      name: 'toastOptions',
      type: 'ToastOptions',
      default: '{}',
      description:
        'Input. Default options of the toasts: class, descriptionClass, classes, style, actionButtonStyle, cancelButtonStyle, unstyled, duration, closeButton and closeButtonAriaLabel.',
    },
    {
      name: 'appendToBody',
      type: 'boolean',
      default: 'true',
      description:
        'Input. Renders the toasts at the end of the body instead of inside the toaster.',
    },
    {
      name: 'invert',
      type: 'boolean',
      default: 'false',
      description: 'Dark toasts in the light theme and vice versa.',
    },
    {
      name: 'offset',
      type: 'Offset',
      default: `'32px'`,
      description: 'Distance to the edges of the screen.',
    },
    {
      name: 'mobileOffset',
      type: 'Offset',
      default: `'16px'`,
      description: 'Distance to the edges on screens up to 600px wide.',
    },
    {
      name: 'gap',
      type: 'number',
      default: '14',
      description: 'Pixels between the expanded toasts.',
    },
    {
      name: 'swipeDirections',
      type: `('top' | 'right' | 'bottom' | 'left')[]`,
      default: 'the edges next to the position',
      description: 'Directions in which the toasts can be swiped.',
    },
    {
      name: 'hotKey',
      type: 'string[]',
      default: `['altKey', 'KeyT']`,
      description: 'Shortcut that moves the focus to the toasts.',
    },
    {
      name: 'dir',
      type: `'ltr' | 'rtl' | 'auto'`,
      default: `'auto'`,
      description: 'Direction of the text, or auto to follow the document.',
    },
    {
      name: 'containerAriaLabel',
      type: 'string',
      default: 'Notifications and the shortcut',
      description: 'Accessible label of the region with the toasts.',
    },
  ];

  protected readonly toasterInputs: Option[] = [
    {
      name: 'id',
      type: 'string',
      description: 'Renders only the toasts with this toasterId.',
    },
    {
      name: 'class',
      type: 'string',
      description: 'Classes of the list of toasts.',
    },
    {
      name: 'style',
      type: 'Record<string, string>',
      description: 'Styles of the list of toasts.',
    },
  ];

  protected readonly toastRef: Option[] = [
    {
      name: 'id',
      type: 'string | number',
      description: 'Id of the toast, to update it.',
    },
    {
      name: 'dismiss()',
      description: 'Closes the toast and calls its onDismiss.',
    },
  ];
}
