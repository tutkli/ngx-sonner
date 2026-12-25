import { Component, DestroyRef, inject } from '@angular/core';
import { ToasterOptions } from '../toaster-options';
import { Hero } from './hero';
import { Installation } from './installation';
import { OtherExamples } from './other-examples';
import { ToastExpand } from './toast-expand';
import { ToastPosition } from './toast-position';
import { ToastTypes } from './toast-types';
import { Usage } from './usage';

@Component({
  selector: 'docs-home',
  imports: [
    Hero,
    Installation,
    Usage,
    ToastTypes,
    ToastPosition,
    ToastExpand,
    OtherExamples,
  ],
  template: `
    <main class="container">
      <docs-hero />
      <div class="content">
        <docs-installation />
        <docs-usage />
        <docs-toast-types />
        <docs-toast-position [(position)]="options.position" />
        <docs-toast-expand [(expand)]="options.expand" />
        <docs-other-examples
          [(richColors)]="options.richColors"
          [(closeButton)]="options.closeButton" />
      </div>
    </main>
  `,
  styles: `
    main {
      padding-top: 40px;
    }
  `,
})
export class Home {
  protected readonly options = inject(ToasterOptions);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.options.reset());
  }
}
