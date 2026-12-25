import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NgxSonnerToaster } from 'ngx-sonner';
import { Footer } from './footer';
import { Header } from './header';
import { ToasterOptions } from './toaster-options';

@Component({
  selector: 'docs-root',
  imports: [NgxSonnerToaster, RouterOutlet, Header, Footer],
  template: `
    <ngx-sonner-toaster
      [theme]="options.theme()"
      [expand]="options.expand()"
      [position]="options.position()"
      [richColors]="options.richColors()"
      [closeButton]="options.closeButton()" />

    <docs-header />
    <router-outlet />
    <docs-footer />
  `,
})
export class App {
  protected readonly options = inject(ToasterOptions);
}
