import { Component, input } from '@angular/core';

@Component({
  selector: 'docs-multiline-toast',
  template: `
    <div [innerHTML]="message()"></div>
  `,
})
export class MultilineToast {
  readonly message = input.required<string>();
}
