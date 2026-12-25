import { Injectable, signal } from '@angular/core';
import { Position, Theme } from 'ngx-sonner';

/** Options of the toaster of the site, which the examples change. */
@Injectable({ providedIn: 'root' })
export class ToasterOptions {
  readonly theme = signal<Theme>('light');
  readonly position = signal<Position>('bottom-right');
  readonly expand = signal(false);
  readonly richColors = signal(false);
  readonly closeButton = signal(false);

  reset() {
    this.theme.set('light');
    this.position.set('bottom-right');
    this.expand.set(false);
    this.richColors.set(false);
    this.closeButton.set(false);
  }
}
