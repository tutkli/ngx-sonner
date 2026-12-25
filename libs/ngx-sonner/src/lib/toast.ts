import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  Component,
  computed,
  effect,
  ElementRef,
  forwardRef,
  inject,
  input,
  linkedSignal,
  OnDestroy,
  output,
  signal,
  untracked,
} from '@angular/core';
import { cn } from './internal/cn';
import {
  getDefaultSwipeDirections,
  getSwipe,
  getSwipeDirection,
  isSwipeOut,
  Swipe,
  SwipeAxis,
} from './internal/swipe';
import { ToastTimer } from './internal/toast-timer';
import { toastState } from './state';
import { ToastIcon } from './toast-icon';
import { ToastLoader } from './toast-loader';
import { ToastRef } from './toast-ref';
import {
  ActiveToast,
  Position,
  SwipeDirection,
  ToastIconTemplates,
  ToastOptions,
} from './types';

@Component({
  selector: 'li[ngx-sonner-toast]',
  imports: [NgComponentOutlet, NgTemplateOutlet, ToastIcon, ToastLoader],
  providers: [{ provide: ToastRef, useExisting: forwardRef(() => Toast) }],
  host: {
    'data-sonner-toast': '',
    tabindex: '0',
    'aria-atomic': 'true',
    '[attr.role]': "toast().important ? 'alert' : null",
    '[attr.inert]': "visible() ? null : ''",
    '[attr.data-styled]': 'styled()',
    '[attr.data-mounted]': 'mounted()',
    '[attr.data-promise]': '!!toast().promise',
    '[attr.data-removed]': 'removed()',
    '[attr.data-visible]': 'visible()',
    '[attr.data-y-position]': 'coords()[0]',
    '[attr.data-x-position]': 'coords()[1]',
    '[attr.data-index]': 'index()',
    '[attr.data-front]': 'index() === 0',
    '[attr.data-swiping]': 'swiping()',
    '[attr.data-dismissible]': 'toast().dismissible',
    '[attr.data-type]': 'type()',
    '[attr.data-rich-colors]': 'toast().richColors ?? richColors()',
    '[attr.data-invert]': 'toast().invert ?? invert()',
    '[attr.data-swiped]': '!!swipe()',
    '[attr.data-swipe-out]': 'swipeOut()',
    '[attr.data-swipe-direction]': 'swipeOutDirection()',
    '[attr.data-expanded]': 'expanded() || (expandByDefault() && mounted())',
    '[class]': 'classes()',
    '[style]': 'styles()',
    '(pointerdown)': 'startSwipe($event)',
    '(pointerup)': 'endSwipe($event)',
    '(pointercancel)': 'resetSwipe()',
    '(pointermove)': 'moveSwipe($event)',
  },
  template: `
    @let data = toast();
    @let classnames = options().classes;

    @if (data.component) {
      <ng-container
        *ngComponentOutlet="data.component; inputs: data.componentProps" />
    } @else {
      @if (data.closeButton ?? options().closeButton ?? closeButton()) {
        <button
          [attr.aria-label]="options().closeButtonAriaLabel ?? 'Close toast'"
          [attr.data-disabled]="loading()"
          data-close-button
          (click)="dismissWithButton()"
          [class]="cn(classnames?.closeButton, data.classes?.closeButton)">
          @if (iconTemplates().close; as template) {
            <ng-container [ngTemplateOutlet]="template" />
          } @else {
            <svg
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              width="12"
              height="12"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="1.5"
              stroke-linecap="round"
              stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          }
        </button>
      }

      @if (type() !== 'default' || data.icon || data.promise) {
        <div data-icon [class]="cn(classnames?.icon, data.classes?.icon)">
          @if (data.icon) {
            <ng-container
              *ngComponentOutlet="data.icon; inputs: data.componentProps" />
          } @else if (iconTemplate(); as template) {
            <ng-container [ngTemplateOutlet]="template" />
          } @else if (loading()) {
            <ngx-sonner-loader
              [class]="cn(classnames?.loader, data.classes?.loader)" />
          } @else {
            <ngx-sonner-icon [type]="type()" />
          }
        </div>
      }
      <div
        data-content
        [class]="cn(classnames?.content, data.classes?.content)">
        @if (data.title; as title) {
          <div data-title [class]="cn(classnames?.title, data.classes?.title)">
            @if (typeof title === 'string') {
              {{ title }}
            } @else {
              <ng-container
                *ngComponentOutlet="title; inputs: data.componentProps" />
            }
          </div>
        }
        @if (data.description; as description) {
          <div
            data-description
            [class]="
              cn(
                options().descriptionClass,
                data.descriptionClass,
                classnames?.description,
                data.classes?.description
              )
            ">
            @if (typeof description === 'string') {
              {{ description }}
            } @else {
              <ng-container
                *ngComponentOutlet="description; inputs: data.componentProps" />
            }
          </div>
        }
      </div>
      @if (data.cancel; as cancel) {
        <button
          data-button
          data-cancel
          [style]="data.cancelButtonStyle ?? options().cancelButtonStyle"
          [class]="cn(classnames?.cancelButton, data.classes?.cancelButton)"
          (click)="runCancel($event)">
          {{ cancel.label }}
        </button>
      }
      @if (data.action; as action) {
        <button
          data-button
          [style]="data.actionButtonStyle ?? options().actionButtonStyle"
          [class]="cn(classnames?.actionButton, data.classes?.actionButton)"
          (click)="runAction($event)">
          {{ action.label }}
        </button>
      }
    }
  `,
})
export class Toast implements ToastRef, OnDestroy {
  private readonly element: HTMLElement = inject(ElementRef).nativeElement;

  readonly toast = input.required<ActiveToast>();
  /** Options of the toaster, which those of the toast override. */
  readonly options = input.required<ToastOptions>();
  readonly index = input.required<number>();
  readonly offset = input.required<number>();
  readonly stackSize = input.required<number>();
  readonly position = input.required<Position>();
  readonly visibleToasts = input.required<number>();
  readonly duration = input.required<number>();
  readonly expanded = input.required<boolean>();
  readonly expandByDefault = input.required<boolean>();
  /** Whether the countdown to close the toast is paused. */
  readonly paused = input.required<boolean>();
  readonly swipeDirections = input.required<SwipeDirection[] | undefined>();
  readonly invert = input.required<boolean>();
  readonly richColors = input.required<boolean>();
  readonly closeButton = input.required<boolean>();
  readonly iconTemplates = input.required<ToastIconTemplates>();

  readonly heightChange = output<number>();

  protected readonly cn = cn;
  protected readonly mounted = signal(false);
  protected readonly visible = computed(
    () => this.index() < this.visibleToasts()
  );
  protected readonly removed = computed(() => this.toast().closing);
  protected readonly swiping = linkedSignal<boolean, boolean>({
    source: this.removed,
    computation: (removed, previous) => removed && !!previous?.value,
  });
  protected readonly swipeOut = linkedSignal<boolean, boolean>({
    source: this.removed,
    computation: (removed, previous) => removed && !!previous?.value,
  });
  protected readonly swipe = linkedSignal<boolean, Swipe | null>({
    source: this.removed,
    computation: (removed, previous) =>
      removed ? (previous?.value ?? null) : null,
  });
  protected readonly swipeOutDirection = computed(() => {
    const swipe = this.swipe();
    return this.swipeOut() && swipe ? getSwipeDirection(swipe) : null;
  });
  private readonly allowedDirections = computed(
    () => this.swipeDirections() ?? getDefaultSwipeDirections(this.position())
  );
  /** Offset of the toast, which does not change while it is closing. */
  private readonly currentOffset = linkedSignal<
    { offset: number; removed: boolean },
    number
  >({
    source: () => ({ offset: this.offset(), removed: this.removed() }),
    computation: ({ offset, removed }, previous) =>
      removed ? (previous?.value ?? offset) : offset,
  });
  private readonly height = signal(0);

  protected readonly type = computed(() => this.toast().type ?? 'default');
  protected readonly loading = computed(() => this.type() === 'loading');
  protected readonly coords = computed(() => this.position().split('-'));
  protected readonly styled = computed(
    () =>
      !(
        this.toast().component ||
        this.toast().unstyled ||
        this.options().unstyled
      )
  );
  protected readonly iconTemplate = computed(() => {
    const type = this.type();
    return type === 'default' || type === 'action'
      ? undefined
      : this.iconTemplates()[type];
  });

  protected readonly classes = computed(() => {
    const toast = this.toast();
    const options = this.options();
    return cn(
      options.class,
      toast.class,
      options.classes?.toast,
      toast.classes?.toast,
      options.classes?.[this.type()],
      toast.classes?.[this.type()]
    );
  });
  protected readonly styles = computed(() => {
    const swipe = this.swipe();
    return {
      '--index': `${this.index()}`,
      '--toasts-before': `${this.index()}`,
      '--z-index': `${this.stackSize() - this.index()}`,
      '--offset': `${this.currentOffset()}px`,
      '--initial-height': this.expandByDefault()
        ? 'auto'
        : `${this.height()}px`,
      '--swipe-amount-x': swipe?.axis === 'x' ? `${swipe.amount}px` : null,
      '--swipe-amount-y': swipe?.axis === 'y' ? `${swipe.amount}px` : null,
      ...this.options().style,
      ...this.toast().style,
    };
  });

  /** Milliseconds until the toast closes, or `null` if it stays open. */
  private readonly autoCloseDuration = computed(() => {
    const toast = this.toast();
    if (this.loading() && (toast.promise || toast.duration === undefined)) {
      return null;
    }

    const duration =
      toast.duration ?? this.options().duration ?? this.duration();
    return duration === Number.POSITIVE_INFINITY ? null : duration;
  });

  private readonly timer = new ToastTimer(() => {
    this.toast().onAutoClose?.(this.toast());
    this.close();
  });
  private readonly resizeObserver =
    typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(() => {
          if (!this.removed()) this.measure();
        });
  private pointerStart: { x: number; y: number; time: number } | null = null;

  constructor() {
    effect(() => {
      this.toast();
      this.timer.reset(this.removed() ? null : this.autoCloseDuration());
    });

    effect(() => {
      if (this.paused()) {
        this.timer.pause();
      } else {
        this.timer.resume();
      }
    });

    afterRenderEffect(() => {
      this.toast();
      if (this.removed()) return;

      untracked(() => {
        this.measure();
        this.observeContent();
        this.mounted.set(true);
      });
    });
  }

  ngOnDestroy() {
    this.timer.stop();
    this.resizeObserver?.disconnect();
  }

  get id() {
    return this.toast().id;
  }

  dismiss() {
    const toast = this.toast();
    if (toast.closing) return;
    this.close();
    toast.onDismiss?.(toast);
  }

  private close() {
    toastState.dismiss(this.toast().id);
  }

  /** Measures the content, whose height is fixed by the styles once mounted. */
  private measure() {
    const { style } = this.element;
    const { height } = style;
    style.height = 'auto';
    const measured = this.element.offsetHeight;
    style.height = height;

    if (this.mounted() && measured === this.height()) return;
    this.height.set(measured);
    this.heightChange.emit(measured);
  }

  /** Follows the changes of size that do not come from the toast. */
  private observeContent() {
    this.resizeObserver?.disconnect();
    for (const child of Array.from(this.element.children)) {
      this.resizeObserver?.observe(child);
    }
  }

  protected startSwipe(event: PointerEvent) {
    if (event.button !== 0 || this.loading() || !this.toast().dismissible) {
      return;
    }

    const target = event.target as HTMLElement;
    // Ensure we maintain correct pointer capture even when going outside the toast (e.g. when swiping)
    target.setPointerCapture(event.pointerId);
    if (target.tagName === 'BUTTON') {
      return;
    }
    this.swiping.set(true);
    this.pointerStart = {
      x: event.clientX,
      y: event.clientY,
      time: event.timeStamp,
    };
  }

  protected moveSwipe(event: PointerEvent) {
    if (!this.pointerStart || this.removed()) return;

    const delta = {
      x: event.clientX - this.pointerStart.x,
      y: event.clientY - this.pointerStart.y,
    };
    const axis = this.swipe()?.axis ?? this.getSwipeAxis(delta);
    if (!axis) return;

    this.swipe.set(getSwipe(axis, delta[axis], this.allowedDirections()));
  }

  protected endSwipe(event: PointerEvent) {
    if (!this.pointerStart || this.removed()) return;

    const swipe = this.swipe();
    const elapsed = event.timeStamp - this.pointerStart.time;
    if (swipe && isSwipeOut(swipe, elapsed, this.allowedDirections())) {
      this.pointerStart = null;
      this.swipeOut.set(true);
      this.dismiss();
      return;
    }

    this.resetSwipe();
  }

  /**
   * Returns the toast to its place. It also removes the selection made by the
   * swipe, which would block the next one; browsers do not report it while the
   * text of the toast cannot be selected.
   */
  protected resetSwipe() {
    this.pointerStart = null;
    if (this.removed()) return;
    if (this.swipe()) window.getSelection()?.removeAllRanges();
    this.swipe.set(null);
    this.swiping.set(false);
  }

  /** Axis of a swipe that starts, unless the user is selecting the text. */
  private getSwipeAxis({ x, y }: Record<SwipeAxis, number>): SwipeAxis | null {
    if (Math.abs(x) <= 1 && Math.abs(y) <= 1) return null;

    const selection = window.getSelection();
    if (
      selection?.toString() &&
      selection.getRangeAt(0).intersectsNode(this.element)
    ) {
      return null;
    }

    return Math.abs(x) > Math.abs(y) ? 'x' : 'y';
  }

  protected dismissWithButton() {
    if (this.loading() || !this.toast().dismissible) return;
    this.dismiss();
  }

  protected runCancel(event: MouseEvent) {
    const toast = this.toast();
    if (toast.closing || !toast.dismissible) return;
    toast.cancel?.onClick?.(event);
    if (event.defaultPrevented) return;
    this.close();
  }

  protected runAction(event: MouseEvent) {
    const toast = this.toast();
    if (toast.closing) return;
    toast.action?.onClick(event);
    if (event.defaultPrevented) return;
    this.close();
  }
}
