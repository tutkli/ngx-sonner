import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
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
import { IconComponent } from './icon.component';
import { cn } from './internal/cn';
import { SWIPE_THRESHOLD } from './internal/constants';
import { ToastTimer } from './internal/toast-timer';
import { LoaderComponent } from './loader.component';
import { toastState } from './state';
import { ToastRef } from './toast-ref';
import {
  ActiveToast,
  Position,
  ToastIconTemplates,
  ToastOptions,
} from './types';

@Component({
  selector: 'li[ngx-sonner-toast]',
  imports: [
    NgComponentOutlet,
    NgTemplateOutlet,
    IconComponent,
    LoaderComponent,
  ],
  providers: [
    { provide: ToastRef, useExisting: forwardRef(() => ToastComponent) },
  ],
  host: {
    'data-sonner-toast': '',
    role: 'status',
    tabindex: '0',
    'aria-atomic': 'true',
    '[attr.aria-live]': "toast().important ? 'assertive' : 'polite'",
    '[attr.data-styled]': 'styled()',
    '[attr.data-mounted]': 'mounted()',
    '[attr.data-promise]': '!!toast().promise',
    '[attr.data-removed]': 'removed()',
    '[attr.data-visible]': 'index() < visibleToasts()',
    '[attr.data-y-position]': 'coords()[0]',
    '[attr.data-x-position]': 'coords()[1]',
    '[attr.data-index]': 'index()',
    '[attr.data-front]': 'index() === 0',
    '[attr.data-swiping]': 'swiping()',
    '[attr.data-dismissible]': 'toast().dismissible',
    '[attr.data-type]': 'type()',
    '[attr.data-invert]': 'toast().invert ?? invert()',
    '[attr.data-swipe-out]': 'swipeOut()',
    '[attr.data-expanded]': 'expanded() || (expandByDefault() && mounted())',
    '[class]': 'classes()',
    '[style]': 'styles()',
    '(pointerdown)': 'onPointerDown($event)',
    '(pointerup)': 'onPointerUp()',
    '(pointermove)': 'onPointerMove($event)',
  },
  template: `
    @let data = toast();
    @let classnames = options().classes;

    @if (data.component) {
      <ng-container
        *ngComponentOutlet="data.component; inputs: data.componentProps" />
    } @else {
      @if (data.closeButton ?? closeButton()) {
        <button
          aria-label="Close toast"
          [attr.data-disabled]="loading()"
          data-close-button
          (click)="onCloseButtonClick()"
          [class]="cn(classnames?.closeButton, data.classes?.closeButton)">
          <svg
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
        </button>
      }

      @if (type() !== 'default' || data.icon || data.promise) {
        <div data-icon>
          @if (data.icon) {
            <ng-container
              *ngComponentOutlet="data.icon; inputs: data.componentProps" />
          } @else if (iconTemplate(); as template) {
            <ng-container [ngTemplateOutlet]="template" />
          } @else if (loading()) {
            <ngx-sonner-loader />
          } @else {
            <ngx-sonner-icon [type]="type()" />
          }
        </div>
      }
      <div data-content>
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
          (click)="onCancelClick($event)">
          {{ cancel.label }}
        </button>
      }
      @if (data.action; as action) {
        <button
          data-button
          [style]="data.actionButtonStyle ?? options().actionButtonStyle"
          [class]="cn(classnames?.actionButton, data.classes?.actionButton)"
          (click)="onActionClick($event)">
          {{ action.label }}
        </button>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent implements ToastRef, OnDestroy {
  toast = input.required<ActiveToast>();
  /** Options of the toaster, which those of the toast override. */
  options = input.required<ToastOptions>();
  index = input.required<number>();
  offset = input.required<number>();
  stackSize = input.required<number>();
  position = input.required<Position>();
  visibleToasts = input.required<number>();
  duration = input.required<number>();
  expanded = input.required<boolean>();
  expandByDefault = input.required<boolean>();
  interacting = input.required<boolean>();
  invert = input.required<boolean>();
  closeButton = input.required<boolean>();
  iconTemplates = input.required<ToastIconTemplates>();

  heightChange = output<number>();

  protected readonly cn = cn;
  protected readonly mounted = signal(false);
  protected readonly removed = computed(() => this.toast().closing);
  protected readonly swiping = linkedSignal<boolean, boolean>({
    source: this.removed,
    computation: (removed, previous) => removed && !!previous?.value,
  });
  protected readonly swipeOut = linkedSignal<boolean, boolean>({
    source: this.removed,
    computation: (removed, previous) => removed && !!previous?.value,
  });
  private readonly swipeAmount = linkedSignal<boolean, number | null>({
    source: this.removed,
    computation: (removed, previous) =>
      removed ? (previous?.value ?? null) : null,
  });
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
    const swipeAmount = this.swipeAmount();
    return {
      '--index': `${this.index()}`,
      '--toasts-before': `${this.index()}`,
      '--z-index': `${this.stackSize() - this.index()}`,
      '--offset': `${this.currentOffset()}px`,
      '--initial-height': this.expandByDefault()
        ? 'auto'
        : `${this.height()}px`,
      '--swipe-amount': swipeAmount === null ? null : `${swipeAmount}px`,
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

  private readonly element: HTMLElement = inject(ElementRef).nativeElement;
  private readonly timer = new ToastTimer(() => {
    this.toast().onAutoClose?.(this.toast());
    this.close();
  });
  private pointerStart: { x: number; y: number } | null = null;

  constructor() {
    effect(() => {
      this.toast();
      this.timer.reset(this.removed() ? null : this.autoCloseDuration());
    });

    effect(() => {
      if (this.expanded() || this.interacting()) {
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
        this.mounted.set(true);
      });
    });
  }

  ngOnDestroy() {
    this.timer.stop();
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

  protected onPointerDown(event: PointerEvent) {
    if (this.loading() || !this.toast().dismissible) return;

    const target = event.target as HTMLElement;
    // Ensure we maintain correct pointer capture even when going outside the toast (e.g. when swiping)
    target.setPointerCapture(event.pointerId);
    if (target.tagName === 'BUTTON') {
      return;
    }
    this.swiping.set(true);
    this.pointerStart = { x: event.clientX, y: event.clientY };
  }

  protected onPointerUp() {
    if (this.swipeOut() || !this.toast().dismissible) return;

    this.pointerStart = null;
    // Remove only if threshold is met
    if (Math.abs(this.swipeAmount() ?? 0) >= SWIPE_THRESHOLD) {
      this.swipeOut.set(true);
      this.dismiss();
      return;
    }

    this.swipeAmount.set(0);
    this.swiping.set(false);
  }

  protected onPointerMove(event: PointerEvent) {
    if (!this.pointerStart || !this.toast().dismissible) return;

    const yPosition = event.clientY - this.pointerStart.y;
    const xPosition = event.clientX - this.pointerStart.x;

    const clamp = this.coords()[0] === 'top' ? Math.min : Math.max;
    const clampedY = clamp(0, yPosition);
    const swipeStartThreshold = event.pointerType === 'touch' ? 10 : 2;
    const isAllowedToSwipe = Math.abs(clampedY) > swipeStartThreshold;

    if (isAllowedToSwipe) {
      this.swipeAmount.set(yPosition);
    } else if (Math.abs(xPosition) > swipeStartThreshold) {
      // User is swiping in wrong direction, so we disable swipe gesture
      // for the current pointer down interaction
      this.pointerStart = null;
    }
  }

  protected onCloseButtonClick() {
    if (this.loading() || !this.toast().dismissible) return;
    this.dismiss();
  }

  protected onCancelClick(event: MouseEvent) {
    const toast = this.toast();
    if (toast.closing || !toast.dismissible) return;
    toast.cancel?.onClick?.(event);
    if (event.defaultPrevented) return;
    this.close();
  }

  protected onActionClick(event: MouseEvent) {
    const toast = this.toast();
    if (toast.closing) return;
    toast.action?.onClick(event);
    if (event.defaultPrevented) return;
    this.close();
  }
}
