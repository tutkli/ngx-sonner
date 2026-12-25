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

Set the default options of the toasters in the providers of the application:

```ts
import { provideSonner } from 'ngx-sonner';

bootstrapApplication(App, {
  providers: [provideSonner({ position: 'top-center', richColors: true })],
});
```

## Documentation

Read it, with interactive examples, at [tutkli.github.io/ngx-sonner](https://tutkli.github.io/ngx-sonner/):

- [Installation](https://tutkli.github.io/ngx-sonner/installation)
- [Toasts](https://tutkli.github.io/ngx-sonner/toasts): types, buttons, promises, updates and callbacks
- [Toaster](https://tutkli.github.io/ngx-sonner/toaster): configuration, theme, position, icons and several toasters
- [Styling](https://tutkli.github.io/ngx-sonner/styling): classes, CSS variables and Tailwind CSS
- [Custom components](https://tutkli.github.io/ngx-sonner/custom-components)
- [Accessibility](https://tutkli.github.io/ngx-sonner/accessibility): keyboard, screen readers and dialogs
- [API](https://tutkli.github.io/ngx-sonner/api)
- [Migration to version 4](https://tutkli.github.io/ngx-sonner/migration), with a prompt for coding agents

## License

[MIT](https://github.com/tutkli/ngx-sonner/blob/master/LICENSE)
