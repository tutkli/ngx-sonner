import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'docs-not-found',
  imports: [RouterLink],
  template: `
    <main class="container">
      <h1>Page not found</h1>
      <p>
        The page does not exist or has been moved. Go to the
        <a routerLink="/">home page</a>
        or read the
        <a routerLink="/installation">documentation</a>
        .
      </p>
    </main>
  `,
  styles: `
    main {
      padding-top: 64px;
    }
  `,
})
export class NotFound {}
