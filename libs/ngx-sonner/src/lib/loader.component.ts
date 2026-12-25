import { ChangeDetectionStrategy, Component } from '@angular/core';

@Component({
  selector: 'ngx-sonner-loader',
  template: `
    <div class="sonner-loading-wrapper" data-visible="true">
      <div class="sonner-spinner">
        @for (_ of bars; track $index) {
          <div class="sonner-loading-bar"></div>
        }
      </div>
    </div>
  `,
  host: { 'aria-hidden': 'true' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoaderComponent {
  protected readonly bars = Array(12).fill(0);
}
