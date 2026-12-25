import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
  afterRenderEffect,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  input,
  OnDestroy,
  output,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { cn } from './internal/cn';
import {
  defaultClasses,
  SWIPE_THRESHOLD,
  TIME_BEFORE_UNMOUNT,
  TOAST_LIFETIME,
} from './internal/constants';
import { ToastTimer } from './internal/toast-timer';
import { AsComponentPipe } from './pipes/as-component.pipe';
import { IsStringPipe } from './pipes/is-string.pipe';
import { toastState } from './state';
import { ToastClassnames, ToastIconTemplates, ToastProps } from './types';

@Component({
  selector: 'ngx-sonner-toast',
  imports: [NgComponentOutlet, NgTemplateOutlet, IsStringPipe, AsComponentPipe],
  template: `
    <li
      #toastRef
      data-sonner-toast
      [attr.aria-live]="toast().important ? 'assertive' : 'polite'"
      aria-atomic="true"
      role="status"
      tabindex="0"
      [class]="toastClasses()"
      [attr.data-styled]="
        !(toast().component || toast().unstyled || unstyled())
      "
      [attr.data-mounted]="mounted()"
      [attr.data-promise]="!!toast().promise"
      [attr.data-removed]="removed()"
      [attr.data-visible]="isVisible()"
      [attr.data-y-position]="coords()[0]"
      [attr.data-x-position]="coords()[1]"
      [attr.data-index]="index()"
      [attr.data-front]="isFront()"
      [attr.data-swiping]="swiping()"
      [attr.data-dismissible]="toast().dismissible"
      [attr.data-type]="toastType()"
      [attr.data-invert]="invert()"
      [attr.data-swipe-out]="swipeOut()"
      [attr.data-expanded]="expanded() || (expandByDefault() && mounted())"
      [style]="toastStyle()"
      (pointerdown)="onPointerDown($event)"
      (pointerup)="onPointerUp()"
      (pointermove)="onPointerMove($event)">
      @if (closeButton() && !toast().component) {
        <button
          aria-label="Close toast"
          [attr.data-disabled]="disabled()"
          data-close-button
          (click)="onCloseButtonClick()"
          [class]="cn(classes().closeButton, toast().classes?.closeButton)">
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

      @if (toast().component) {
        <ng-container
          *ngComponentOutlet="
            toast().component | asComponent;
            inputs: toast().componentProps
          " />
      } @else {
        @if (toastType() !== 'default' || toast().icon || toast().promise) {
          <div data-icon>
            @if (toastType() === 'loading' && !toast().icon) {
              @if (iconTemplates().loading; as template) {
                <ng-container [ngTemplateOutlet]="template" />
              } @else {
                <ng-content select="[loading-icon]" />
              }
            }
            @if (toast().icon) {
              <ng-container
                *ngComponentOutlet="
                  toast().icon | asComponent;
                  inputs: toast().componentProps
                " />
            } @else {
              @switch (toastType()) {
                @case ('success') {
                  @if (iconTemplates().success; as template) {
                    <ng-container [ngTemplateOutlet]="template" />
                  } @else {
                    <ng-content select="[success-icon]" />
                  }
                }
                @case ('error') {
                  @if (iconTemplates().error; as template) {
                    <ng-container [ngTemplateOutlet]="template" />
                  } @else {
                    <ng-content select="[error-icon]" />
                  }
                }
                @case ('warning') {
                  @if (iconTemplates().warning; as template) {
                    <ng-container [ngTemplateOutlet]="template" />
                  } @else {
                    <ng-content select="[warning-icon]" />
                  }
                }
                @case ('info') {
                  @if (iconTemplates().info; as template) {
                    <ng-container [ngTemplateOutlet]="template" />
                  } @else {
                    <ng-content select="[info-icon]" />
                  }
                }
              }
            }
          </div>
        }
        <div data-content>
          @if (toast().title; as title) {
            <div
              data-title
              [class]="cn(classes().title, toast().classes?.title)">
              @if (title | isString) {
                {{ toast().title }}
              } @else {
                <ng-container
                  *ngComponentOutlet="
                    title | asComponent;
                    inputs: toast().componentProps
                  " />
              }
            </div>
          }
          @if (toast().description; as description) {
            <div
              data-description
              [class]="
                cn(
                  descriptionClass(),
                  toastDescriptionClass(),
                  classes().description,
                  toast().classes?.description
                )
              ">
              @if (description | isString) {
                {{ toast().description }}
              } @else {
                <ng-container
                  *ngComponentOutlet="
                    description | asComponent;
                    inputs: toast().componentProps
                  " />
              }
            </div>
          }
        </div>
        @if (toast().cancel; as cancel) {
          <button
            data-button
            data-cancel
            [style]="cancelButtonStyle() ?? toast().cancelButtonStyle"
            [class]="cn(classes().cancelButton, toast().classes?.cancelButton)"
            (click)="onCancelClick($event)">
            {{ cancel.label }}
          </button>
        }
        @if (toast().action; as action) {
          <button
            data-button
            [style]="actionButtonStyle() ?? toast().actionButtonStyle"
            [class]="cn(classes().actionButton, toast().classes?.actionButton)"
            (click)="onActionClick($event)">
            {{ action.label }}
          </button>
        }
      }
    </li>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent implements OnDestroy {
  protected readonly cn = cn;

  toast = input.required<ToastProps['toast']>();
  index = input.required<ToastProps['index']>();
  offset = input.required<ToastProps['offset']>();
  stackSize = input.required<ToastProps['stackSize']>();
  expanded = input.required<ToastProps['expanded']>();
  _invert = input.required<ToastProps['invert']>({ alias: 'invert' });
  position = input.required<ToastProps['position']>();
  visibleToasts = input.required<ToastProps['visibleToasts']>();
  expandByDefault = input.required<ToastProps['expandByDefault']>();
  _closeButton = input.required<ToastProps['closeButton']>({
    alias: 'closeButton',
  });
  interacting = input.required<ToastProps['interacting']>();
  cancelButtonStyle = input<ToastProps['cancelButtonStyle']>();
  actionButtonStyle = input<ToastProps['actionButtonStyle']>();
  duration = input<ToastProps['duration']>(TOAST_LIFETIME);
  descriptionClass = input<ToastProps['descriptionClass']>('');
  _classes = input<ToastProps['classes']>({}, { alias: 'classes' });
  unstyled = input<ToastProps['unstyled']>(false);
  _class = input('', { alias: 'class' });
  _style = input<Record<string, unknown>>({}, { alias: 'style' });
  iconTemplates = input<ToastIconTemplates>({});

  heightChange = output<number>();
  /** Emits when the exit animation starts. */
  closing = output<void>();

  mounted = signal(false);
  removed = signal(false);
  swiping = signal(false);
  swipeOut = signal(false);
  offsetBeforeRemove = signal(0);
  height = signal(0);

  toastRef = viewChild.required<ElementRef<HTMLLIElement>>('toastRef');

  classes = computed<ToastClassnames>(() => ({
    ...defaultClasses,
    ...this._classes(),
  }));

  isFront = computed(() => this.index() === 0);
  isVisible = computed(() => this.index() + 1 <= this.visibleToasts());
  toastType = computed(() => this.toast().type ?? 'default');
  toastClass = computed(() => this.toast().class ?? '');
  toastPosition = computed(() => this.toast().position ?? this.position());
  toastDescriptionClass = computed(() => this.toast().descriptionClass ?? '');

  pointerStartRef: { x: number; y: number } | null = null;

  coords = computed(() => this.toastPosition().split('-'));
  invert = computed(() => this.toast().invert ?? this._invert());
  closeButton = computed(() => this.toast().closeButton ?? this._closeButton());
  disabled = computed(() => this.toastType() === 'loading');

  private readonly timer = new ToastTimer(() => {
    this.toast().onAutoClose?.(this.toast());
    this.deleteToast();
  });

  /** Milliseconds until the toast closes, or `null` if it stays open. */
  autoCloseDuration = computed(() => {
    const toast = this.toast();
    if (toast.promise && this.toastType() === 'loading') return null;

    const duration = toast.duration ?? this.duration() ?? TOAST_LIFETIME;
    return duration === Number.POSITIVE_INFINITY ? null : duration;
  });

  toastClasses = computed(() =>
    cn(
      this._class(),
      this.toastClass(),
      this.classes().toast,
      this.toast().classes?.toast,
      this.classes()[this.toastType()],
      this.toast().classes?.[this.toastType()]
    )
  );
  toastStyle = computed(() => ({
    '--index': `${this.index()}`,
    '--toasts-before': `${this.index()}`,
    '--z-index': `${this.stackSize() - this.index()}`,
    '--offset': `${this.removed() ? this.offsetBeforeRemove() : this.offset()}px`,
    '--initial-height': this.expandByDefault() ? 'auto' : `${this.height()}px`,
    ...this._style(),
    ...this.toast().style,
  }));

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

    effect(() => {
      if (this.toast().delete) {
        untracked(() => this.deleteToast());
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

  deleteToast() {
    if (this.removed()) return;

    this.timer.stop();
    this.offsetBeforeRemove.set(this.offset());
    this.removed.set(true);
    this.closing.emit();

    const { id } = this.toast();
    setTimeout(() => toastState.dismiss(id), TIME_BEFORE_UNMOUNT);
  }

  /** Measures the content, whose height is fixed by the styles once mounted. */
  private measure() {
    const element = this.toastRef().nativeElement;
    const { height } = element.style;
    element.style.height = 'auto';
    const measured = element.offsetHeight;
    element.style.height = height;

    if (this.mounted() && measured === this.height()) return;
    this.height.set(measured);
    this.heightChange.emit(measured);
  }

  onPointerDown(event: PointerEvent) {
    if (this.disabled() || !this.toast().dismissible) return;

    this.offsetBeforeRemove.set(this.offset());
    const target = event.target as HTMLElement;
    // Ensure we maintain correct pointer capture even when going outside the toast (e.g. when swiping)
    target.setPointerCapture(event.pointerId);
    if (target.tagName === 'BUTTON') {
      return;
    }
    this.swiping.set(true);
    this.pointerStartRef = { x: event.clientX, y: event.clientY };
  }

  onPointerUp() {
    if (this.swipeOut() || !this.toast().dismissible) return;

    this.pointerStartRef = null;
    const swipeAmount = Number(
      this.toastRef()
        .nativeElement.style.getPropertyValue('--swipe-amount')
        .replace('px', '') || 0
    );

    // Remove only if threshold is met
    if (Math.abs(swipeAmount) >= SWIPE_THRESHOLD) {
      this.offsetBeforeRemove.set(this.offset());
      this.toast().onDismiss?.(this.toast());
      this.deleteToast();
      this.swipeOut.set(true);
      return;
    }

    this.toastRef().nativeElement.style.setProperty('--swipe-amount', '0px');
    this.swiping.set(false);
  }

  onPointerMove(event: PointerEvent) {
    if (!this.pointerStartRef || !this.toast().dismissible) return;

    const yPosition = event.clientY - this.pointerStartRef.y;
    const xPosition = event.clientX - this.pointerStartRef.x;

    const clamp = this.coords()[0] === 'top' ? Math.min : Math.max;
    const clampedY = clamp(0, yPosition);
    const swipeStartThreshold = event.pointerType === 'touch' ? 10 : 2;
    const isAllowedToSwipe = Math.abs(clampedY) > swipeStartThreshold;

    if (isAllowedToSwipe) {
      this.toastRef().nativeElement.style.setProperty(
        '--swipe-amount',
        `${yPosition}px`
      );
    } else if (Math.abs(xPosition) > swipeStartThreshold) {
      // User is swiping in wrong direction, so we disable swipe gesture
      // for the current pointer down interaction
      this.pointerStartRef = null;
    }
  }

  onCloseButtonClick() {
    if (this.disabled() || !this.toast().dismissible) return;
    this.deleteToast();
    this.toast().onDismiss?.(this.toast());
  }

  onCancelClick(event: MouseEvent) {
    const toast = this.toast();
    if (!toast.dismissible) return;
    toast.cancel?.onClick?.(event);
    if (event.defaultPrevented) return;
    this.deleteToast();
  }

  onActionClick(event: MouseEvent) {
    const toast = this.toast();
    toast.action?.onClick(event);
    if (event.defaultPrevented) return;
    this.deleteToast();
  }
}
