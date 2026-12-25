import { Component, DestroyRef, inject } from '@angular/core';
import { Position, Theme, toast } from 'ngx-sonner';
import { CodeBlock } from '../code-block';
import { Example, Examples } from '../examples';
import { ToasterOptions } from '../toaster-options';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';

@Component({
  selector: 'docs-toaster-page',
  imports: [CodeBlock, Examples, GuidePage, GuideSection],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="Configuration">
        <p>
          <code>provideSonner()</code> sets the options of all the toasters.
        </p>
        <docs-code-block [code]="configuration" language="typescript" />
        <p>
          With a function, you can use <code>inject()</code>, and the options
          are updated when the signals it reads change.
        </p>
        <docs-code-block [code]="reactiveConfiguration" language="typescript" />
        <p>
          The options that usually change are also inputs of the toaster, which
          take priority: <code>theme</code>, <code>position</code>,
          <code>expand</code>, <code>richColors</code>,
          <code>closeButton</code>, <code>duration</code>,
          <code>visibleToasts</code>, <code>toastOptions</code> and
          <code>appendToBody</code>. The <code>toastOptions</code> of both are
          merged.
        </p>
        <p>
          To configure only some toasters, add <code>provideSonner()</code> to
          the <code>providers</code> of the component that contains them. It
          replaces the configuration of the application.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="Theme">
        <p>
          The default theme is <code>light</code>. Use <code>system</code> to
          follow the one of the operating system.
        </p>
        <docs-examples [examples]="themes" />
      </docs-guide-section>

      <docs-guide-section heading="Position">
        <docs-examples [examples]="positions" />
      </docs-guide-section>

      <docs-guide-section heading="Expanded toasts">
        <p>
          The toasts are stacked and expand on hover. Use <code>expand</code> to
          keep them expanded, and <code>visibleToasts</code> to change how many
          are visible, 3 by default.
        </p>
        <docs-examples [examples]="expansion" />
      </docs-guide-section>

      <docs-guide-section heading="Rich colors">
        <docs-examples [examples]="colors" />
      </docs-guide-section>

      <docs-guide-section heading="Close button">
        <docs-examples [examples]="closeButtons" />
      </docs-guide-section>

      <docs-guide-section heading="Offset and gap">
        <p>
          <code>offset</code> is the distance to the edges of the screen,
          <code>32px</code> by default. <code>mobileOffset</code> replaces it on
          screens up to 600px wide, where the default is <code>16px</code>. The
          sides that you leave out keep the default. <code>gap</code> is the
          distance in pixels between the expanded toasts, 14 by default.
        </p>
        <docs-code-block [code]="offset" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Swipe directions">
        <p>
          The toasts can be swiped towards the edges next to them: down or to
          the right with the default position. Set <code>dismissible</code> to
          <code>false</code> in a toast to prevent it, which also disables its
          close and cancel buttons.
        </p>
        <docs-code-block [code]="swipeDirections" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Text direction">
        <p>
          The toasts follow the direction of the document, unless you set
          <code>dir</code>.
        </p>
        <docs-code-block [code]="direction" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Icons">
        <p>
          Replace the default icons with templates inside the toaster. To change
          the icon of a single toast, use its <code>icon</code> option.
        </p>
        <docs-code-block [code]="icons" language="xml" />
      </docs-guide-section>

      <docs-guide-section heading="Several toasters">
        <p>
          A toaster with an <code>id</code> only renders the toasts with that
          <code>toasterId</code>. The toasts without it are rendered by the
          toasters without an <code>id</code>.
        </p>
        <docs-code-block [code]="toasters" language="xml" />
        <docs-code-block [code]="toasterId" language="typescript" />
      </docs-guide-section>
    </docs-guide-page>
  `,
})
export class ToasterPage {
  private readonly options = inject(ToasterOptions);

  protected readonly themes = (['light', 'dark', 'system'] as const).map(
    (theme: Theme): Example => ({
      name: theme,
      code: `<ngx-sonner-toaster theme="${theme}" />`,
      language: 'xml',
      run: () => {
        this.options.theme.set(theme);
        toast('Event has been created');
      },
    })
  );

  protected readonly positions = (
    [
      'top-left',
      'top-center',
      'top-right',
      'bottom-left',
      'bottom-center',
      'bottom-right',
    ] as const
  ).map((position: Position): Example => ({
    name: position,
    code: `<ngx-sonner-toaster position="${position}" />`,
    language: 'xml',
    run: () => {
      this.options.position.set(position);
      toast('Event has been created');
    },
  }));

  protected readonly expansion: Example[] = [
    {
      name: 'Expanded',
      code: `<ngx-sonner-toaster expand />`,
      language: 'xml',
      run: () => this.showSeveralToasts(true),
    },
    {
      name: 'Default',
      code: `<ngx-sonner-toaster />`,
      language: 'xml',
      run: () => this.showSeveralToasts(false),
    },
  ];

  protected readonly colors: Example[] = [
    {
      name: 'All the toasts',
      code: `<ngx-sonner-toaster richColors />`,
      language: 'xml',
      run: () => {
        this.options.richColors.set(true);
        toast.success('Event has been created');
      },
    },
    {
      name: 'One toast',
      code: `toast.error('Event has not been created', { richColors: true });`,
      language: 'typescript',
      run: () => {
        this.options.richColors.set(false);
        toast.error('Event has not been created', { richColors: true });
      },
    },
  ];

  protected readonly closeButtons: Example[] = [
    {
      name: 'All the toasts',
      code: `<ngx-sonner-toaster closeButton />`,
      language: 'xml',
      run: () => {
        this.options.closeButton.set(true);
        toast('Event has been created');
      },
    },
    {
      name: 'One toast',
      code: `toast('Event has been created', { closeButton: true });`,
      language: 'typescript',
      run: () => {
        this.options.closeButton.set(false);
        toast('Event has been created', { closeButton: true });
      },
    },
  ];

  protected readonly configuration = `bootstrapApplication(App, {
  providers: [
    provideSonner({
      position: 'top-center',
      hotKey: ['KeyC'],
      toastOptions: { duration: 6000 },
    }),
  ],
});`;

  protected readonly reactiveConfiguration = `provideSonner(() => ({
  containerAriaLabel: inject(Translations).notifications(),
}));`;

  protected readonly offset = `provideSonner({
  offset: { top: 80, right: '5vw' },
  mobileOffset: '24px',
  gap: 8,
});`;

  protected readonly swipeDirections = `provideSonner({ swipeDirections: ['left', 'right'] });`;

  protected readonly direction = `provideSonner({ dir: 'rtl' });`;

  protected readonly icons = `<ngx-sonner-toaster>
  <ng-template #loadingIcon><app-loading-icon /></ng-template>
  <ng-template #successIcon><app-success-icon /></ng-template>
  <ng-template #errorIcon><app-error-icon /></ng-template>
  <ng-template #infoIcon><app-info-icon /></ng-template>
  <ng-template #warningIcon><app-warning-icon /></ng-template>
  <ng-template #closeIcon><app-close-icon /></ng-template>
</ngx-sonner-toaster>`;

  protected readonly toasters = `<ngx-sonner-toaster />
<ngx-sonner-toaster id="editor" position="top-center" />`;

  protected readonly toasterId = `toast('Draft saved', { toasterId: 'editor' });`;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.options.reset());
  }

  private showSeveralToasts(expand: boolean) {
    this.options.expand.set(expand);
    toast('First event has been created');
    toast('Second event has been created');
    toast('Third event has been created');
  }
}
