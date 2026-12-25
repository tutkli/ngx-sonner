import { Component, contentChildren, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { GUIDE_PAGES } from './guide-pages';
import { GuideSection } from './guide-section';

/** Title, table of contents and links to the next pages of a guide page. */
@Component({
  selector: 'docs-guide-page',
  imports: [RouterLink],
  template: `
    <h1>{{ page.title }}</h1>
    <p class="description">{{ page.description }}</p>

    @if (sections().length > 2) {
      <nav class="contents" aria-label="On this page">
        @for (section of sections(); track section.anchor()) {
          <a [routerLink]="[]" [fragment]="section.anchor()">
            {{ section.heading() }}
          </a>
        }
      </nav>
    }

    <ng-content />

    <nav class="pagination" aria-label="Previous and next pages">
      @if (previous; as previous) {
        <a [routerLink]="['/', previous.path]">← {{ previous.title }}</a>
      }
      @if (next; as next) {
        <a class="next" [routerLink]="['/', next.path]">{{ next.title }} →</a>
      }
    </nav>
  `,
  styles: `
    h1 {
      margin: 0;
      font-size: 32px;
      line-height: 40px;
    }

    .description {
      margin: 8px 0 0;
      font-size: 18px;
      color: var(--gray11);
    }

    .contents {
      display: flex;
      flex-wrap: wrap;
      gap: 6px 16px;
      margin-top: 24px;
      padding: 12px 16px;
      border: 1px solid var(--gray3);
      border-radius: 6px;
      background: var(--gray1);
      font-size: 14px;
    }

    a {
      color: var(--gray11);
      text-decoration: none;
    }

    a:hover {
      color: var(--gray12);
      text-decoration: underline;
    }

    .pagination {
      display: flex;
      margin-top: 64px;
      font-size: 14px;
      font-weight: 500;
    }

    .next {
      margin-left: auto;
    }
  `,
})
export class GuidePage {
  protected readonly sections = contentChildren(GuideSection);

  private readonly index = this.findIndex();
  protected readonly page = GUIDE_PAGES[this.index];
  protected readonly previous = GUIDE_PAGES[this.index - 1];
  protected readonly next = GUIDE_PAGES[this.index + 1];

  private findIndex() {
    const path = inject(ActivatedRoute).snapshot.routeConfig?.path;
    return GUIDE_PAGES.findIndex(page => page.path === path);
  }
}
