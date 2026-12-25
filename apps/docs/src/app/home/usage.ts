import { Component } from '@angular/core';
import { CodeBlock } from '../code-block';
import { usageSnippet } from './usage-snippet';

@Component({
  selector: 'docs-usage',
  imports: [CodeBlock],
  template: `
    <div>
      <h2>Usage</h2>
      <p>Render the toaster in the root of your app.</p>
      <docs-code-block [code]="usageSnippet" language="typescript" />
    </div>
  `,
})
export class Usage {
  protected readonly usageSnippet = usageSnippet;
}
