import { Component } from '@angular/core';
import { CodeBlock } from '../code-block';
import { usageSnippet } from '../home/usage-snippet';
import { GuidePage } from './guide-page';
import { GuideSection } from './guide-section';

@Component({
  selector: 'docs-installation-page',
  imports: [CodeBlock, GuidePage, GuideSection],
  template: `
    <docs-guide-page>
      <docs-guide-section heading="Install the package">
        <docs-code-block [code]="install" language="bash" />
        <p>
          Version 4 needs Angular 22 or later. Use version 3 with Angular 19 to
          21, version 2 with Angular 18, and version 1 with Angular 17.3.
        </p>
      </docs-guide-section>

      <docs-guide-section heading="Render a toast">
        <p>
          Add the toaster once, usually in the root component. It is the place
          where the toasts are rendered. Then call <code>toast()</code> from
          anywhere, even outside an injection context.
        </p>
        <docs-code-block [code]="usage" language="typescript" />
      </docs-guide-section>

      <docs-guide-section heading="Set the default options">
        <p>
          Use <code>provideSonner()</code> to configure all the toasters of the
          application. It is optional.
        </p>
        <docs-code-block [code]="configuration" language="typescript" />
      </docs-guide-section>
    </docs-guide-page>
  `,
})
export class InstallationPage {
  protected readonly usage = usageSnippet;

  protected readonly install = `npm install ngx-sonner
# or
pnpm add ngx-sonner
# or
yarn add ngx-sonner
# or
bun add ngx-sonner`;

  protected readonly configuration = `import { provideSonner } from 'ngx-sonner';

bootstrapApplication(App, {
  providers: [provideSonner({ position: 'top-center', richColors: true })],
});`;
}
