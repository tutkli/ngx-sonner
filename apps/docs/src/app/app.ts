import { Component, signal } from '@angular/core';
import { NgxSonnerToaster, Position } from 'ngx-sonner';
import { Footer } from './footer';
import { Hero } from './home/hero';
import { Installation } from './home/installation';
import { OtherExamples } from './home/other-examples';
import { ToastExpand } from './home/toast-expand';
import { ToastPosition } from './home/toast-position';
import { ToastTypes } from './home/toast-types';
import { Usage } from './home/usage';

@Component({
  selector: 'docs-root',
  imports: [
    NgxSonnerToaster,
    Hero,
    Installation,
    Usage,
    ToastTypes,
    ToastPosition,
    ToastExpand,
    OtherExamples,
    Footer,
  ],
  template: `
    <ngx-sonner-toaster
      [expand]="expand()"
      [position]="position()"
      [richColors]="richColors()"
      [closeButton]="closeButton()" />

    <main class="container">
      <docs-hero />
      <div class="content">
        <docs-installation />
        <docs-usage />
        <docs-toast-types />
        <docs-toast-position [(position)]="position" />
        <docs-toast-expand [(expand)]="expand" />
        <docs-other-examples
          [(richColors)]="richColors"
          [(closeButton)]="closeButton" />
      </div>
    </main>
    <docs-footer />
  `,
})
export class App {
  protected readonly expand = signal(false);
  protected readonly position = signal<Position>('bottom-right');
  protected readonly richColors = signal(false);
  protected readonly closeButton = signal(false);
}
