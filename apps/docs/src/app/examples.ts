import { Component, input, linkedSignal } from '@angular/core';
import { CodeBlock, CodeLanguage } from './code-block';

export type Example = {
  name: string;
  code: string;
  language?: CodeLanguage;
  run: () => void;
};

/** Buttons that run each example and show its code. */
@Component({
  selector: 'docs-examples',
  imports: [CodeBlock],
  template: `
    <div class="buttons">
      @for (example of examples(); track example.name) {
        <button
          class="button"
          [attr.data-active]="active() === example"
          (click)="example.run(); active.set(example)">
          {{ example.name }}
        </button>
      }
    </div>
    <docs-code-block [code]="active().code" [language]="active().language" />
  `,
})
export class Examples {
  readonly examples = input.required<Example[]>();

  protected readonly active = linkedSignal(() => this.examples()[0]);
}
