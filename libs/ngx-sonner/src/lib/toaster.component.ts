import { isPlatformBrowser } from '@angular/common';
import {
  booleanAttribute,
  ChangeDetectionStrategy,
  Component,
  computed,
  contentChild,
  DestroyRef,
  ElementRef,
  inject,
  input,
  linkedSignal,
  numberAttribute,
  PLATFORM_ID,
  signal,
  TemplateRef,
  viewChild,
  ViewEncapsulation,
} from '@angular/core';
import {
  GAP,
  TOAST_LIFETIME,
  TOAST_WIDTH,
  VIEWPORT_OFFSET,
  VISIBLE_TOASTS_AMOUNT,
} from './internal/constants';
import { createStacks, ToastHeights } from './internal/stacks';
import { toastState } from './state';
import { ToastComponent } from './toast.component';
import { ToasterProps, ToastIconTemplates, ToastT } from './types';

@Component({
  selector: 'ngx-sonner-toaster',
  imports: [ToastComponent],
  host: {
    '(document:keydown)': 'handleKeydown($event)',
  },
  template: `
    @if (isBrowser && toasts().length > 0) {
      <section
        [attr.aria-label]="
          containerAriaLabel() ?? 'Notifications ' + hotKeyLabel()
        "
        [tabIndex]="-1">
        @for (stack of stacks(); track stack.position) {
          <ol
            #listRef
            [tabIndex]="-1"
            [class]="_class()"
            data-sonner-toaster
            [attr.data-theme]="actualTheme()"
            [attr.data-rich-colors]="richColors()"
            [attr.dir]="dir() === 'auto' ? getDocumentDirection() : dir()"
            [attr.data-y-position]="stack.position.split('-')[0]"
            [attr.data-x-position]="stack.position.split('-')[1]"
            (blur)="handleBlur($event)"
            (focus)="handleFocus($event)"
            (mouseenter)="expanded.set(true)"
            (mousemove)="expanded.set(true)"
            (mouseleave)="handleMouseLeave()"
            (pointerdown)="handlePointerDown($event)"
            (pointerup)="interacting.set(false)"
            [style.--front-toast-height.px]="stack.frontHeight"
            [style]="toasterStyles()">
            @for (
              item of stack.toasts;
              track item.toast.id;
              let index = $index
            ) {
              <li
                ngx-sonner-toast
                [toast]="item.toast"
                [options]="toastOptions()"
                [index]="index"
                [offset]="item.offset"
                [stackSize]="stack.toasts.length"
                [position]="stack.position"
                [visibleToasts]="visibleToasts()"
                [duration]="duration()"
                [expanded]="expanded()"
                [expandByDefault]="expand()"
                [interacting]="interacting()"
                [invert]="invert()"
                [closeButton]="closeButton()"
                [iconTemplates]="iconTemplates()"
                (heightChange)="setHeight(item.toast.id, $event)"
                (closing)="deleteHeight(item.toast.id)"></li>
            }
          </ol>
        }
      </section>
    }
  `,
  styleUrl: 'toaster.component.css',
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class NgxSonnerToaster {
  protected readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  protected readonly toasts = toastState.toasts;

  invert = input<ToasterProps['invert'], boolean | string>(false, {
    transform: booleanAttribute,
  });
  theme = input<ToasterProps['theme']>('light');
  position = input<ToasterProps['position']>('bottom-right');
  hotKey = input<ToasterProps['hotkey']>(['altKey', 'KeyT']);
  richColors = input<ToasterProps['richColors'], boolean | string>(false, {
    transform: booleanAttribute,
  });
  expand = input<ToasterProps['expand'], boolean | string>(false, {
    transform: booleanAttribute,
  });
  duration = input<ToasterProps['duration'], number | string>(TOAST_LIFETIME, {
    transform: numberAttribute,
  });
  visibleToasts = input<ToasterProps['visibleToasts'], number | string>(
    VISIBLE_TOASTS_AMOUNT,
    { transform: numberAttribute }
  );
  closeButton = input<ToasterProps['closeButton'], boolean | string>(false, {
    transform: booleanAttribute,
  });
  toastOptions = input<ToasterProps['toastOptions']>({});
  offset = input<ToasterProps['offset']>(null);
  dir = input<ToasterProps['dir']>(this.getDocumentDirection());
  containerAriaLabel = input<ToasterProps['containerAriaLabel']>();
  _class = input('', { alias: 'class' });
  _style = input<Record<string, string>>({}, { alias: 'style' });

  /** Heights of the toasts that are not closing. */
  private readonly heights = linkedSignal<ToastT[], ToastHeights>({
    source: this.toasts,
    computation: (toasts, previous) => {
      const ids = new Set(toasts.map(toast => toast.id));
      return new Map(
        Array.from(previous?.value ?? []).filter(([id]) => ids.has(id))
      );
    },
  });

  protected readonly stacks = computed(() =>
    createStacks(this.toasts(), this.heights(), this.position())
  );

  protected readonly expanded = linkedSignal<ToastT[], boolean>({
    source: this.toasts,
    computation: (toasts, previous) =>
      toasts.length > 1 && (previous?.value ?? false),
  });
  private readonly prefersDark = signal(false);
  protected readonly actualTheme = computed(() => {
    const theme = this.theme();
    if (theme !== 'system') return theme;
    return this.prefersDark() ? 'dark' : 'light';
  });
  protected readonly interacting = signal(false);

  protected readonly loadingIcon = contentChild('loadingIcon', {
    read: TemplateRef,
  });
  protected readonly successIcon = contentChild('successIcon', {
    read: TemplateRef,
  });
  protected readonly errorIcon = contentChild('errorIcon', {
    read: TemplateRef,
  });
  protected readonly warningIcon = contentChild('warningIcon', {
    read: TemplateRef,
  });
  protected readonly infoIcon = contentChild('infoIcon', { read: TemplateRef });

  protected readonly iconTemplates = computed<ToastIconTemplates>(() => ({
    loading: this.loadingIcon(),
    success: this.successIcon(),
    error: this.errorIcon(),
    warning: this.warningIcon(),
    info: this.infoIcon(),
  }));

  private readonly listRef = viewChild<ElementRef<HTMLOListElement>>('listRef');
  private lastFocusedElement: HTMLElement | null = null;
  private isFocusWithin = false;

  protected readonly hotKeyLabel = computed(() =>
    this.hotKey().join('+').replace(/Key/g, '').replace(/Digit/g, '')
  );

  protected readonly toasterStyles = computed(() => ({
    '--offset':
      typeof this.offset() === 'number'
        ? `${this.offset()}px`
        : (this.offset() ?? `${VIEWPORT_OFFSET}`),
    '--width': `${TOAST_WIDTH}px`,
    '--gap': `${GAP}px`,
    ...this._style(),
  }));

  constructor() {
    if (this.isBrowser) {
      this.trackColorScheme();
    } else {
      toastState.reset();
    }
  }

  protected setHeight(id: ToastT['id'], height: number) {
    this.heights.update(heights => new Map(heights).set(id, height));
  }

  protected deleteHeight(id: ToastT['id']) {
    this.heights.update(heights => {
      const next = new Map(heights);
      next.delete(id);
      return next;
    });
  }

  protected handleBlur(event: FocusEvent) {
    if (
      this.isFocusWithin &&
      !(event.target as HTMLOListElement).contains(
        event.relatedTarget as HTMLElement
      )
    ) {
      this.isFocusWithin = false;
      this.lastFocusedElement?.focus({ preventScroll: true });
      this.lastFocusedElement = null;
    }
  }

  protected handleFocus(event: FocusEvent) {
    const isNotDismissible =
      event.target instanceof HTMLElement &&
      event.target.dataset['dismissible'] === 'false';

    if (isNotDismissible) return;

    if (!this.isFocusWithin) {
      this.isFocusWithin = true;
      this.lastFocusedElement = event.relatedTarget as HTMLElement | null;
    }
  }

  protected handlePointerDown(event: MouseEvent) {
    const isNotDismissible =
      event.target instanceof HTMLElement &&
      event.target.dataset['dismissible'] === 'false';

    if (isNotDismissible) return;
    this.interacting.set(true);
  }

  protected handleMouseLeave() {
    if (!this.interacting()) {
      this.expanded.set(false);
    }
  }

  protected handleKeydown(event: KeyboardEvent) {
    const listRef = this.listRef()?.nativeElement;
    if (!listRef) return;

    const isHotkeyPressed = this.hotKey().every(
      key => (event as never)[key] || event.code === key
    );

    if (isHotkeyPressed) {
      this.expanded.set(true);
      listRef.focus();
    }

    if (
      event.code === 'Escape' &&
      (document.activeElement === listRef ||
        listRef.contains(document.activeElement))
    ) {
      this.expanded.set(false);
    }
  }

  private trackColorScheme() {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const update = () => this.prefersDark.set(query.matches);

    update();
    query.addEventListener('change', update);
    inject(DestroyRef).onDestroy(() =>
      query.removeEventListener('change', update)
    );
  }

  protected getDocumentDirection(): ToasterProps['dir'] {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return 'ltr';
    }

    const dirAttribute = document.documentElement.getAttribute('dir');

    if (!dirAttribute || dirAttribute === 'auto') {
      return window.getComputedStyle(document.documentElement)
        .direction as ToasterProps['dir'];
    }

    return dirAttribute as ToasterProps['dir'];
  }
}
