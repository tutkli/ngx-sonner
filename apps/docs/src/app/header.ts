import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'docs-header',
  imports: [RouterLink],
  template: `
    <header>
      <a class="brand" routerLink="/">ngx-sonner</a>
      <nav aria-label="Main">
        <a routerLink="/installation">Docs</a>
        <a routerLink="/api">API</a>
        <a href="https://github.com/tutkli/ngx-sonner" target="_blank">
          GitHub
        </a>
      </nav>
    </header>
  `,
  styles: `
    header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      max-width: 908px;
      margin: 0 auto;
      padding: 16px var(--side-padding);
      font-size: 14px;
    }

    nav {
      display: flex;
      gap: 20px;
    }

    a {
      color: var(--gray11);
      text-decoration: none;
    }

    a:hover {
      color: var(--gray12);
    }

    .brand {
      font-weight: 600;
      color: var(--gray12);
    }
  `,
})
export class Header {}
