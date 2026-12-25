import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { GUIDE_PAGES } from './guide-pages';

@Component({
  selector: 'docs-guide',
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  template: `
    <nav aria-label="Guide">
      @for (page of pages; track page.path) {
        <a
          [routerLink]="['/', page.path]"
          routerLinkActive="active"
          ariaCurrentWhenActive="page">
          {{ page.title }}
        </a>
      }
    </nav>
    <main>
      <router-outlet />
    </main>
  `,
  styles: `
    :host {
      display: grid;
      grid-template-columns: 180px minmax(0, 680px);
      gap: 48px;
      justify-content: center;
      padding: 32px var(--side-padding) 0;
    }

    nav {
      position: sticky;
      top: 32px;
      align-self: start;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }

    a {
      padding: 6px 10px;
      border-radius: 6px;
      font-size: 14px;
      color: var(--gray11);
      text-decoration: none;
      white-space: nowrap;
    }

    a:hover {
      color: var(--gray12);
    }

    a.active {
      background: var(--gray3);
      color: var(--gray12);
      font-weight: 500;
    }

    @media (max-width: 800px) {
      :host {
        grid-template-columns: minmax(0, 1fr);
        gap: 24px;
        padding-top: 8px;
      }

      nav {
        position: static;
        flex-direction: row;
        overflow-x: auto;
        margin: 0 calc(-1 * var(--side-padding));
        padding: 4px var(--side-padding);
      }
    }
  `,
})
export class Guide {
  protected readonly pages = GUIDE_PAGES;
}
