import { Component, computed, model } from '@angular/core';
import { toast } from 'ngx-sonner';
import { CodeBlock } from '../code-block';

@Component({
  selector: 'docs-toast-expand',
  imports: [CodeBlock],
  template: `
    <div>
      <h2>Expand</h2>
      <p>
        You can change the amount of toasts visible through the
        <code>visibleToasts</code>
        input.
      </p>
      <div class="buttons">
        <button
          [attr.data-active]="expand()"
          class="button"
          (click)="expandToasts()">
          Expand
        </button>
        <button
          [attr.data-active]="!expand()"
          class="button"
          (click)="collapseToasts()">
          Default
        </button>
      </div>
      <docs-code-block [code]="expandSnippet()" />
    </div>
  `,
})
export class ToastExpand {
  readonly expand = model.required<boolean>();

  protected readonly expandSnippet = computed(
    () => `<ngx-sonner-toaster [expand]="${this.expand()}" />`
  );

  protected expandToasts() {
    toast('Event has been created', {
      description: 'Monday, January 3rd at 6:00pm',
    });
    this.expand.set(true);
  }

  protected collapseToasts() {
    toast('Event has been created', {
      description: 'Monday, January 3rd at 6:00pm',
    });
    this.expand.set(false);
  }
}
