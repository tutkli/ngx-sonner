import { Component, input } from '@angular/core';

export type Option = {
  name: string;
  type?: string;
  default?: string;
  description: string;
};

@Component({
  selector: 'docs-options-table',
  template: `
    <dl>
      @for (option of options(); track option.name) {
        <div>
          <dt>
            <code class="name">{{ option.name }}</code>
            @if (option.type) {
              <code class="type">{{ option.type }}</code>
            }
          </dt>
          <dd>
            {{ option.description }}
            @if (option.default) {
              <span class="default">
                Default:
                <code>{{ option.default }}</code>
              </span>
            }
          </dd>
        </div>
      }
    </dl>
  `,
  styles: `
    dl {
      margin: 16px 0 0;
      border-top: 1px solid var(--gray3);
    }

    dl > div {
      padding: 10px 0;
      border-bottom: 1px solid var(--gray3);
    }

    dd {
      margin: 2px 0 0;
      font-size: 14px;
      line-height: 22px;
      color: var(--gray11);
    }

    code {
      padding: 0;
      line-height: 20px;
      overflow-wrap: anywhere;
    }

    .name {
      margin-right: 12px;
      font-weight: 600;
      color: var(--gray12);
    }

    .type {
      color: var(--gray11);
    }

    .default {
      display: block;
    }
  `,
})
export class OptionsTable {
  readonly options = input.required<Option[]>();
}
