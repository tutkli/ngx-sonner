import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterRenderEffect,
  booleanAttribute,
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
  untracked,
  viewChild,
  viewChildren,
  ViewEncapsulation,
} from '@angular/core';
import {
  GAP,
  TOAST_LIFETIME,
  TOAST_WIDTH,
  VISIBLE_TOASTS_AMOUNT,
} from './internal/constants';
import { getOffsetStyles } from './internal/offset';
import { createStacks, ToastHeights } from './internal/stacks';
import { moveToTopLayer } from './internal/top-layer';
import { toastState } from './state';
import { Toast } from './toast';
import { ToasterProps, ToastIconTemplates, ToastT } from './types';

@Component({
  selector: 'ngx-sonner-toaster',
  imports: [Toast],
  host: {
    '(document:keydown)': 'handleKeydown($event)',
    '(document:visibilitychange)': 'updateDocumentHidden()',
    '(document:pointerup)': 'interacting.set(false)',
    '(document:pointercancel)': 'interacting.set(false)',
  },
  template: `
    @if (isBrowser) {
      <section
        #containerRef
        data-sonner-container
        aria-live="polite"
        aria-relevant="additions text"
        aria-atomic="false"
        [attr.aria-label]="
          containerAriaLabel() ?? 'Notifications ' + hotKeyLabel()
        "
        [tabIndex]="-1"
        (focusin)="trackFocusIn($event)"
        (focusout)="trackFocusOut($event)">
        @for (stack of visibleStacks(); track stack.position) {
          <ol
            #listRef
            [tabIndex]="-1"
            [class]="class()"
            data-sonner-toaster
            [attr.data-theme]="actualTheme()"
            [attr.dir]="dir() === 'auto' ? getDocumentDirection() : dir()"
            [attr.data-y-position]="stack.position.split('-')[0]"
            [attr.data-x-position]="stack.position.split('-')[1]"
            (mouseenter)="expanded.set(true)"
            (mousemove)="expanded.set(true)"
            (mouseleave)="collapse()"
            (pointerdown)="startInteraction($event)"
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
                [paused]="paused()"
                [swipeDirections]="swipeDirections()"
                [invert]="invert()"
                [richColors]="richColors()"
                [closeButton]="closeButton()"
                [iconTemplates]="iconTemplates()"
                (heightChange)="setHeight(item.toast.id, $event)"></li>
            }
          </ol>
        }
      </section>
    }
  `,
  styleUrl: 'toaster.css',
  encapsulation: ViewEncapsulation.None,
})
export class NgxSonnerToaster {
  protected readonly isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  readonly id = input<ToasterProps['id']>();
  readonly invert = input<ToasterProps['invert'], boolean | string>(false, {
    transform: booleanAttribute,
  });
  readonly theme = input<ToasterProps['theme']>('light');
  readonly position = input<ToasterProps['position']>('bottom-right');
  readonly hotKey = input<ToasterProps['hotkey']>(['altKey', 'KeyT']);
  readonly richColors = input<ToasterProps['richColors'], boolean | string>(
    false,
    {
      transform: booleanAttribute,
    }
  );
  readonly expand = input<ToasterProps['expand'], boolean | string>(false, {
    transform: booleanAttribute,
  });
  readonly duration = input<ToasterProps['duration'], number | string>(
    TOAST_LIFETIME,
    {
      transform: numberAttribute,
    }
  );
  readonly visibleToasts = input<
    ToasterProps['visibleToasts'],
    number | string
  >(VISIBLE_TOASTS_AMOUNT, { transform: numberAttribute });
  readonly closeButton = input<ToasterProps['closeButton'], boolean | string>(
    false,
    {
      transform: booleanAttribute,
    }
  );
  readonly toastOptions = input<ToasterProps['toastOptions']>({});
  readonly gap = input<ToasterProps['gap'], number | string>(GAP, {
    transform: numberAttribute,
  });
  readonly offset = input<ToasterProps['offset']>(null);
  readonly mobileOffset = input<ToasterProps['mobileOffset']>(null);
  readonly swipeDirections = input<ToasterProps['swipeDirections']>();
  readonly dir = input<ToasterProps['dir']>(this.getDocumentDirection());
  readonly containerAriaLabel = input<ToasterProps['containerAriaLabel']>();
  readonly appendToBody = input<ToasterProps['appendToBody'], boolean | string>(
    true,
    {
      transform: booleanAttribute,
    }
  );
  readonly class = input('');
  readonly style = input<Record<string, string>>({});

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

  protected readonly closeIcon = contentChild('closeIcon', {
    read: TemplateRef,
  });

  private readonly containerRef =
    viewChild<ElementRef<HTMLElement>>('containerRef');
  private readonly listRefs =
    viewChildren<ElementRef<HTMLOListElement>>('listRef');
  protected readonly toasts = computed(() =>
    toastState.toasts().filter(toast => toast.toasterId === this.id())
  );

  private readonly newestToastId = computed(() => this.toasts()[0]?.id);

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
    createStacks(this.toasts(), this.heights(), this.position(), this.gap())
  );

  protected readonly visibleStacks = computed(() =>
    this.toasts().length > 0 ? this.stacks() : []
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
  private readonly keyboardFocused = signal(false);
  private readonly documentHidden = signal(this.isBrowser && document.hidden);
  protected readonly paused = computed(
    () =>
      this.expanded() ||
      this.interacting() ||
      this.keyboardFocused() ||
      this.documentHidden()
  );

  protected readonly iconTemplates = computed<ToastIconTemplates>(() => ({
    loading: this.loadingIcon(),
    success: this.successIcon(),
    error: this.errorIcon(),
    warning: this.warningIcon(),
    info: this.infoIcon(),
    close: this.closeIcon(),
  }));

  private lastFocusedElement: HTMLElement | null = null;
  private isFocusWithin = false;

  protected readonly hotKeyLabel = computed(() =>
    this.hotKey().join('+').replace(/Key/g, '').replace(/Digit/g, '')
  );

  protected readonly toasterStyles = computed(() => ({
    ...getOffsetStyles(this.offset(), this.mobileOffset()),
    '--width': `${TOAST_WIDTH}px`,
    '--gap': `${this.gap()}px`,
    ...this.style(),
  }));

  constructor() {
    if (this.isBrowser) {
      this.trackColorScheme();
      this.attachContainer();
      this.restoreFocusOfRemovedToasts();
    } else {
      toastState.reset();
    }
  }

  protected setHeight(id: ToastT['id'], height: number) {
    this.heights.update(heights => new Map(heights).set(id, height));
  }

  protected trackFocusIn(event: FocusEvent) {
    if (!this.isFocusWithin) {
      this.isFocusWithin = true;
      this.lastFocusedElement = event.relatedTarget as HTMLElement | null;
    }
    this.keyboardFocused.set(
      (event.target as HTMLElement).matches(':focus-visible')
    );
  }

  /** The focus stays in the toasts when the window loses it. */
  protected trackFocusOut(event: FocusEvent) {
    const container = event.currentTarget as HTMLElement;
    const nextElement = event.relatedTarget as HTMLElement | null;
    if (
      container.contains(nextElement) ||
      container.contains(document.activeElement)
    ) {
      return;
    }
    this.leaveFocus(nextElement === null);
  }

  /**
   * Collapses the toasts and returns the focus to where it was if the user was
   * using the keyboard.
   */
  private leaveFocus(restore: boolean) {
    const element = this.lastFocusedElement;
    const wasKeyboardFocused = this.keyboardFocused();

    this.isFocusWithin = false;
    this.lastFocusedElement = null;
    this.keyboardFocused.set(false);
    if (!wasKeyboardFocused) return;

    this.expanded.set(false);
    if (restore) element?.focus({ preventScroll: true });
  }

  /** Browsers may not report that a removed element had the focus. */
  private restoreFocusOfRemovedToasts() {
    afterRenderEffect(() => {
      this.toasts();
      const container = this.containerRef()?.nativeElement;
      if (this.isFocusWithin && !container?.contains(document.activeElement)) {
        untracked(() => this.leaveFocus(true));
      }
    });
  }

  protected startInteraction(event: MouseEvent) {
    const isNotDismissible =
      event.target instanceof HTMLElement &&
      event.target.dataset['dismissible'] === 'false';

    if (isNotDismissible) return;
    this.interacting.set(true);
  }

  protected collapse() {
    if (!this.interacting()) {
      this.expanded.set(false);
    }
  }

  protected handleKeydown(event: KeyboardEvent) {
    if (this.toasts().length === 0) return;

    const hotKey = this.hotKey();
    const isHotkeyPressed =
      hotKey.length > 0 &&
      hotKey.every(key => (event as never)[key] || event.code === key);

    if (isHotkeyPressed) {
      this.expanded.set(true);
      this.focusNewestStack();
    }

    if (
      event.code === 'Escape' &&
      this.containerRef()?.nativeElement.contains(document.activeElement)
    ) {
      this.expanded.set(false);
    }
  }

  private focusNewestStack() {
    const index = this.visibleStacks().findIndex(
      ({ toasts }) => toasts[0]?.toast.id === this.newestToastId()
    );
    this.listRefs()[index]?.nativeElement.focus();
  }

  protected updateDocumentHidden() {
    this.documentHidden.set(document.hidden);
  }

  /**
   * Keeps the toasts out of the app root, which dialogs hide from assistive
   * technologies, and in the top layer, over the dialogs that are already open.
   */
  private attachContainer() {
    const host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
    const { body } = inject(DOCUMENT);
    let container: HTMLElement | undefined;

    afterRenderEffect({
      write: () => {
        container = this.containerRef()?.nativeElement;
        const parent = this.appendToBody() ? body : host;
        this.newestToastId();
        if (!container) return;

        if (container.parentNode !== parent) parent.appendChild(container);
        moveToTopLayer(container);
      },
    });

    inject(DestroyRef).onDestroy(() => container?.remove());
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
