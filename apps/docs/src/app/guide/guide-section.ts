import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'docs-guide-section',
  imports: [RouterLink],
  host: { '[id]': 'anchor()' },
  template: `
    <h2>
      <a [routerLink]="[]" [fragment]="anchor()">{{ heading() }}</a>
    </h2>
    <ng-content />
  `,
  styles: `
    :host {
      display: block;
      margin-top: 48px;
      scroll-margin-top: 24px;
    }

    h2 {
      margin: 0 0 12px;
      font-size: 20px;
      font-weight: 600;
    }

    a {
      text-decoration: none;
    }

    a:hover {
      text-decoration: underline;
    }
  `,
})
export class GuideSection {
  readonly heading = input.required<string>();

  /** Fragment of the URL that points to the section. */
  readonly anchor = computed(() =>
    this.heading()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
  );
}
