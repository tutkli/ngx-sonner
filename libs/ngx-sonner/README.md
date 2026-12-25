# ngx-sonner

An opinionated toast component for Angular.

Based on [emilkowalski](https://github.com/emilkowalski)'s React [implementation](https://sonner.emilkowal.ski/).

## Angular compatibility

| ngx-sonner | @angular |
| ---------- | -------- |
| 4.0.0      | ≥22.0.0  |
| 3.0.0      | ≥19.0.0  |
| 2.0.0      | ≥18.0.0  |
| 1.0.0      | ≥17.3.0  |

## Quick start

Install it with your favorite package manager:

```bash
npm i ngx-sonner
# or
yarn add ngx-sonner
# or
pnpm add ngx-sonner
# or
bun add ngx-sonner
```

Add `<ngx-sonner-toaster />` to your app, it will be the place where all your toasts will be rendered. After that, you can use `toast()` from anywhere in your app.

```ts
import { toast, NgxSonnerToaster } from 'ngx-sonner';

@Component({
  selector: 'app-root',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster />
    <button (click)="toast('My first toast')">Give me a toast</button>
  `,
})
export class App {
  protected readonly toast = toast;
}
```

## Table of contents

- [toast()](#toast)
  - [Creating toasts](#creating-toasts)
    - [Default](#default)
    - [Success](#success)
    - [Info](#info)
    - [Warning](#warning)
    - [Error](#error)
    - [Action](#action)
    - [Cancel](#cancel)
    - [Promise](#promise)
    - [Loading](#loading)
    - [Custom component](#custom-component)
    - [Headless](#headless)
    - [Interacting with the toast from a component](#interacting-with-the-toast-from-a-component)
    - [Dynamic position](#dynamic-position)
  - [Other](#other)
    - [Updating a toast](#updating-a-toast)
    - [On Close Callback](#on-close-callback)
    - [Dismissing toasts programmatically](#dismissing-toasts-programmatically)
    - [Getting the open toasts](#getting-the-open-toasts)
- [Toaster](#toaster)
  - [Configuration](#configuration)
  - [Theme](#theme)
  - [Position](#position)
  - [Expand](#expand)
  - [Custom Icons](#custom-icons)
  - [Close button](#close-button)
  - [Rich colors](#rich-colors)
  - [Custom offset](#custom-offset)
  - [Gap](#gap)
  - [Swipe directions](#swipe-directions)
  - [Text direction](#text-direction)
  - [Inverted colors](#inverted-colors)
  - [Several toasters](#several-toasters)
  - [Duration](#duration)
  - [Keyboard focus](#keyboard-focus)
  - [Accessible label](#accessible-label)
- [Styling](#styling)
  - [TailwindCSS](#tailwind-css)

## toast()

Use it to render a toast. You can call it from anywhere, even outside of an injection context.

### Creating toasts

#### Default

Most basic toast. You can customize it (and any other type) by passing an options object as the second argument.

```ts
toast('Event has been created');
```

With custom icon and description:

```ts
toast('Event has been created', {
  description: 'Monday, January 3rd at 6:00pm',
  icon: CalendarIcon,
});
```

#### Success

Renders a checkmark icon in front of the message.

```ts
toast.success('Event has been created');
```

#### Info

Renders a question mark icon in front of the message.

```ts
toast.info('Event has new information');
```

#### Warning

Renders a warning icon in front of the message.

```ts
toast.warning('Event has warning');
```

#### Error

Renders an error icon in front of the message.

```ts
toast.error('Event has not been created');
```

#### Action

Renders a primary button, clicking it will close the toast and run the callback passed via `onClick`.
You can prevent the toast from closing by calling `event.preventDefault()` in the onClick callback.

```ts
toast('My action toast', {
  action: {
    label: 'Action',
    onClick: () => console.log('Action!'),
  },
});
```

#### Cancel

Renders a secondary button, clicking it will close the toast and run the callback passed via `onClick`.
You can prevent the toast from closing by calling `event.preventDefault()` in the onClick callback.

```ts
toast('My cancel toast', {
  cancel: {
    label: 'Cancel',
    onClick: () => console.log('Cancel!'),
  },
});
```

#### Promise

Starts in a loading state and will update automatically after the promise resolves or fails.

```ts
toast.promise(() => new Promise(resolve => setTimeout(resolve, 2000)), {
  loading: 'Loading',
  success: 'Success',
  error: 'Error',
});
```

You can pass a function to the success/error messages to incorporate the result/error of the promise.

```ts
toast.promise(promise, {
  loading: 'Loading...',
  success: data => {
    return `${data.name} has been added!`;
  },
  error: 'Error',
});
```

The `description` can also be a function, called with the result or the error. To set other options depending on the result, return an object with the `message` and the options. All these functions can be async.

```ts
toast.promise(promise, {
  loading: 'Saving...',
  success: 'Saved',
  error: error => ({
    message: 'It could not be saved',
    description: `${error}`,
    duration: 10000,
  }),
});
```

#### Loading

Renders a toast with a loading spinner. Useful when you want to handle various states yourself instead of using a promise toast.

```ts
const id = toast.loading('Loading data');

toast.success('Data loaded', { id });
```

A loading toast stays open until you update it or dismiss it, unless it has its own `duration`.

#### Custom Component

You can pass a component as the first argument instead of a string to render custom component while maintaining default styling.

```ts
toast(CustomToast);
```

#### Headless

You can use `toast.custom()` to render an unstyled toast with a custom component while maintaining the functionality.

```ts
import { CustomToast } from './custom-toast';

toast.custom(CustomToast);
```

#### Interacting with the toast from a component

The components rendered inside a toast can inject `ToastRef` to close it with `dismiss()`, which also calls `onDismiss`. It has the `id` of the toast too, in case you want to update it.

Use `inputs` to set the inputs of the component. They can be functions, which lets you react to what happens inside it. The names and the types of the signal inputs are checked. The components used as `icon` or `description` do not receive them.

```ts
import { Component, inject, input } from '@angular/core';
import { ToastRef } from 'ngx-sonner';

@Component({
  selector: 'app-event-toast',
  template: `
    <p>{{ eventName() }} has been deleted</p>
    <button (click)="revert()">Revert</button>
    <button (click)="toastRef.dismiss()">Close</button>
  `,
})
export class EventToast {
  protected readonly toastRef = inject(ToastRef);

  eventName = input.required<string>();
  onRevert = input.required<() => void>();

  revert() {
    this.onRevert()();
    this.toastRef.dismiss();
  }
}
```

```ts
toast.custom(EventToast, {
  inputs: {
    eventName: 'Louvre Museum',
    onRevert: () => this.restoreEvent(),
  },
  onDismiss: () => console.log('Closed'),
});
```

#### Dynamic position

You can change the position of the toast dynamically by passing a position prop to the toast function. It will not affect the positioning of other toasts.

```ts
// Available positions:
// top-left, top-center, top-right, bottom-left, bottom-center, bottom-right
toast('Hello World', {
  position: 'top-center',
});
```

### Other

#### Updating a toast

You can update a toast by using the `toast` function and passing it the id of the toast you want to update, the rest stays the same.

```ts
const toastId = toast('Sonner');

toast.success('Toast has been updated', {
  id: toastId,
});
```

#### On Close Callback

You can pass `onDismiss` and `onAutoClose` callbacks to each toast. `onDismiss` gets fired when the close button gets clicked, the toast is swiped or a component inside it calls `ToastRef.dismiss()`. `onAutoClose` fires when the toast disappears automatically after it's timeout (duration prop).

```ts
toast('Event has been created', {
  onDismiss: t => console.log(`Toast with id ${t.id} has been dismissed`),
  onAutoClose: t =>
    console.log(`Toast with id ${t.id} has been closed automatically`),
});
```

#### Dismissing toasts programmatically

To close a toast programmatically, with its exit animation, use `toast.dismiss(id)`. The `toast()` function returns the id of the toast. The `onDismiss` callback is not called.

```ts
const toastId = toast('Event has been created');

toast.dismiss(toastId);
```

You can also dismiss all toasts at once by calling `toast.dismiss()` without an id.

```ts
toast.dismiss();
```

#### Getting the open toasts

`toast.getToasts()` returns the toasts that are open. It reads a signal, so you can use it inside a `computed`, an `effect` or a template.

```ts
openToasts = computed(() => toast.getToasts().length);
```

## Toaster

This component renders all the toasts, you can place it anywhere in your app.

### Configuration

Set the default options of all the toasters with `provideSonner`, in the providers of the application:

```ts
import { provideSonner } from 'ngx-sonner';

bootstrapApplication(App, {
  providers: [
    provideSonner({
      position: 'top-center',
      hotKey: ['KeyC'],
      offset: '80px',
      gap: 8,
    }),
  ],
});
```

Pass a function to use `inject()` or to update the options when a signal changes:

```ts
provideSonner(() => ({
  containerAriaLabel: inject(Translations).notifications(),
}));
```

These options can also be set through the inputs of a toaster, which take priority: `theme`, `position`, `expand`, `richColors`, `closeButton`, `duration`, `visibleToasts`, `toastOptions` and `appendToBody`. The `toastOptions` of both are merged.

To configure only some toasters, add `provideSonner` to the `providers` of the component that contains them. It replaces the configuration of the application.

### Theme

You can change the theme with the `theme` option. Default theme is light.

```html
<ngx-sonner-toaster theme="dark" />
```

### Position

You can change the position with the `position` option. Default is `bottom-right`.

```html
<!-- Available positions -->
<!-- top-left, top-center, top-right, bottom-left, bottom-center, bottom-right -->

<ngx-sonner-toaster position="top-center" />
```

### Expand

Toasts can also be expanded by default with the `expand` option. You can also change the amount of visible toasts which is 3 by default.

```html
<ngx-sonner-toaster expand visibleToasts="9" />
```

### Custom icons

You can change the default icons by providing a template for each of them inside the toaster component.

```html
<ngx-sonner-toaster>
  <ng-template #loadingIcon><custom-loading-icon /></ng-template>
  <ng-template #successIcon><custom-success-icon /></ng-template>
  <ng-template #errorIcon><custom-error-icon /></ng-template>
  <ng-template #infoIcon><custom-info-icon /></ng-template>
  <ng-template #warningIcon><custom-warning-icon /></ng-template>
  <ng-template #closeIcon><custom-close-icon /></ng-template>
</ngx-sonner-toaster>
```

### Close button

Add a close button to all toasts with the `closeButton` option.

```html
<ngx-sonner-toaster closeButton />
```

Its label for screen readers is `Close toast`. You can change it through `toastOptions`:

```html
<ngx-sonner-toaster
  closeButton
  [toastOptions]="{ closeButtonAriaLabel: 'Cerrar' }" />
```

### Rich colors

You can make error and success state more colorful with the `richColors` option.

```html
<ngx-sonner-toaster richColors />
```

Or only for a toast:

```ts
toast.success('Event has been created', { richColors: true });
```

### Custom offset

Offset from the edges of the screen, `32px` by default. Use `mobileOffset` for screens up to 600px wide, where the default is `16px`.

```ts
provideSonner({ offset: '80px', mobileOffset: '24px' });
```

Both can be different on each side. The sides you leave out keep the default offset.

```ts
provideSonner({ offset: { top: 80, right: '5vw' } });
```

### Gap

Distance in pixels between the toasts when they are expanded, 14 by default.

```ts
provideSonner({ gap: 8 });
```

### Swipe directions

Toasts can be swiped towards the edges next to them: down or to the right with the default position. Use `swipeDirections` to change it.

```ts
provideSonner({ swipeDirections: ['left', 'right'] });
```

### Text direction

The toasts follow the direction of the document. Use `dir` to set it:

```ts
provideSonner({ dir: 'rtl' });
```

### Inverted colors

Use `invert` to show dark toasts in light mode and vice versa.

```ts
provideSonner({ invert: true });
```

Or only for a toast:

```ts
toast('Event has been created', { invert: true });
```

### Several toasters

Give an `id` to a toaster to render only the toasts with that `toasterId`. The toasts without a `toasterId` are rendered by the toasters without an `id`.

```html
<ngx-sonner-toaster />
<ngx-sonner-toaster id="editor" position="top-center" />
```

```ts
toast('Draft saved', { toasterId: 'editor' });
```

### Dialogs

The toasts are rendered at the end of the `<body>` and in the [top layer](https://developer.mozilla.org/en-US/docs/Glossary/Top_layer), so they can be used while a dialog, such as the one of the Angular CDK, is open.

A native `<dialog>` opened with `showModal()` blocks everything outside it. To use toasts in it, add a toaster inside the dialog and set `appendToBody` to `false`:

```html
<dialog>
  <ngx-sonner-toaster id="dialog" [appendToBody]="false" />
</dialog>
```

The toasts no longer inherit the styles of the elements around the toaster, so set the `--ngx-sonner-*` variables on `:root` or `body`.

### Duration

You can change the duration of each toast by using the `duration` property, or change the duration of all toasts like this:

```html
<ngx-sonner-toaster duration="10000" />
```

```ts
toast('Event has been created', {
  duration: 10000,
});

// Persisent toast
toast('Event has been created', {
  duration: Number.POSITIVE_INFINITY,
});
```

### Keyboard focus

You can focus on the toast area by pressing ⌥/alt + T. The toasts stay open while you navigate them with the keyboard, and the focus goes back to where it was when you leave them. You can override it by providing an array of `event.code` values for each key.

```ts
provideSonner({ hotKey: ['KeyC'] });
```

Use an empty array to disable the shortcut.

### Accessible label

The region that contains the toasts is labelled `Notifications` followed by the keyboard shortcut. Use `containerAriaLabel` to replace the whole label, for example to translate it.

```ts
provideSonner({ containerAriaLabel: 'Avisos (Alt + T)' });
```

## Styling

Styling can be done globally via `toastOptions`, this way every toast will have the same styling.

```html
<ngx-sonner-toaster
  [toastOptions]="{
		style: { background: 'red' },
    class: 'my-toast',
	}" />
```

You can also use the same props when calling `toast` to style a specific toast.

```ts
toast('Event has been created', {
  style: { background: 'red' },
  class: 'my-toast',
  descriptionClass: 'my-toast-description',
});
```

### Tailwind CSS

The preferred way to style the toasts with tailwind is by using the `unstyled` prop. That will give you an unstyled toast which you can then style with tailwind.

```html
<ngx-sonner-toaster
  [toastOptions]="{
		unstyled: true,
		classes: {
			toast: 'bg-blue-400',
			title: 'text-red-400',
			description: 'text-red-400',
			actionButton: 'bg-zinc-400',
			cancelButton: 'bg-orange-400',
			closeButton: 'bg-lime-400',
			icon: 'text-zinc-400',
			content: 'gap-2',
		}
	}" />
```

You can do the same when calling `toast()`.

```ts
toast('Hello World', {
  unstyled: true,
  classes: {
    toast: 'bg-blue-400',
    title: 'text-red-400 text-2xl',
    description: 'text-red-400',
    actionButton: 'bg-zinc-400',
    cancelButton: 'bg-orange-400',
    closeButton: 'bg-lime-400',
  },
});
```

Styling per toast type is also possible.

```html
<ngx-sonner-toaster
  [toastOptions]="{
		unstyled: true,
		classes: {
			error: 'bg-red-400',
			success: 'text-green-400',
			warning: 'text-yellow-400',
			info: 'bg-blue-400',
		}
	}" />
```

## License

[MIT](https://github.com/tutkli/ngx-sonner/blob/master/LICENSE)
