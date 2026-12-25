/** Prompt that migrates a project from version 3, for a coding agent. */
export const migrationPrompt = `Migrate this project from ngx-sonner 3 to ngx-sonner 4.

Work on the code that uses ngx-sonner and leave the rest as it is. Do not commit. If something is not covered here, read the types of the installed package in node_modules/ngx-sonner instead of guessing.

## 1. Check the requirements

- ngx-sonner 4 needs Angular 22 or later. Look at the version of @angular/core. If it is older, stop and tell me: that update has to be done first.
- Install ngx-sonner@4 with the package manager of the project.
- Find every use before editing: imports from "ngx-sonner", <ngx-sonner-toaster>, calls to toast(), and "sonner" in styles, templates and tests (unit and e2e).

## 2. Changes that break the build

a) Inputs of the toaster. offset, hotKey, dir, invert and containerAriaLabel are no longer inputs of <ngx-sonner-toaster>. Move them to provideSonner(), imported from "ngx-sonner":

- One toaster, or several with the same values: add provideSonner({ ... }) to the providers of the application (app.config.ts, bootstrapApplication or the root NgModule).
- Toasters with different values: add provideSonner({ ... }) to the providers of the component that contains each toaster. It replaces the configuration of the application, it is not merged with it.
- Values that change at runtime: pass a function, provideSonner(() => ({ ... })). It can use inject() and it is evaluated again when the signals it reads change. The values have to be signals. If they live in a component, move them to a service, since the providers of the application cannot read them from it.

theme, position, expand, richColors, closeButton, duration, visibleToasts, toastOptions, class and style are still inputs. Leave them where they are.

b) componentProps is now called inputs, in the options of toast(), toast.custom() and the rest of the functions. Only the main component receives them: the one passed to toast.custom() or used as the message. The components used as icon or description do not, and that is NOT an error when the message is a text: look for every use of componentProps together with icon or description. If the values are fixed, use a component that sets them in its template. If they change with each toast, use a component as the message that renders the text with the icon or the description, and tell me, because the layout can change.

The names and types of the signal inputs are now checked. Fix the errors that are real. Inputs with an alias, and @Input() in a component that also has signal inputs, are rejected although they work: cast the object there. The components that only have @Input() are not checked and need no cast.

c) The delete option is removed. Replace toast(message, { id, delete: true }) with toast.dismiss(id).

d) toastState is not exported:

- toastState.dismiss() and toastState.reset() -> toast.dismiss()
- toastState.toasts() -> toast.getToasts(), which also reads a signal, so it works in computed() and effect(). It does not include the toasts that are closing
- toastState.success() and the other functions -> the same function of toast
- toastState.heights, addHeight and removeHeight have no replacement

e) Types: ToasterProps -> SonnerConfig, where every option is optional and hotkey is called hotKey. loadingIcon is not in it. HeightT, ToastToDismiss and ToastProps have no replacement.

f) The members of the NgxSonnerToaster class are protected. If the code reads its toasts through a viewChild, use toast.getToasts().

## 3. Changes that do NOT give an error

Search for each of them, since the build passes without fixing them.

a) Custom icons. The loading-icon, success-icon, error-icon, info-icon and warning-icon attributes are ignored, so the default icons are shown. Wrap each icon in a template inside the toaster, and remove the attribute:

<ngx-sonner-toaster>
  <ng-template #successIcon><app-check-icon /></ng-template>
</ngx-sonner-toaster>

The names are #loadingIcon, #successIcon, #errorIcon, #infoIcon and #warningIcon.

b) The toasts are rendered at the end of the body, not inside the toaster:

- Move the --ngx-sonner-* variables set on the toaster or on an element around it to :root or body.
- Change the selectors that start from the toaster or its ancestors, including ::ng-deep, so that they start at [data-sonner-toaster], and move them to the global styles. If the project has none, use a component with ViewEncapsulation.None.
- If they have to stay inside the toaster, set [appendToBody]="false".

c) Selectors in styles and tests:

- ngx-sonner-toast -> [data-sonner-toast], which is an li and a direct child of [data-sonner-toaster]
- [data-rich-colors='true'] [data-sonner-toast] -> [data-sonner-toaster] [data-sonner-toast][data-rich-colors='true']. Keep [data-sonner-toaster] at the start: without it, the selector has the same specificity as the one of the library and may not override it
- --offset of the toaster -> --offset-top, --offset-right, --offset-bottom and --offset-left. On mobile, --mobile-offset -> --mobile-offset-top and so on. Prefer offset and mobileOffset in provideSonner().
- --swipe-amount -> --swipe-amount-x and --swipe-amount-y
- [role='status'] and [aria-live] in a toast -> [data-sonner-toast]. Only the toasts with important have a role, which is alert.

d) Loading toasts. toast.loading() no longer closes after the default duration. Check that each one is updated with its id or closed with toast.dismiss(id) in every path, including the errors. If a path does nothing with it, close it there, as before, and tell me in case I prefer to show an error.

e) The style option. Version 3.1 ignored style in the options of a toast and in toastOptions, and now it is applied, also over richColors and to the toasts of toast.custom(). If the project comes from 3.1, list these uses for me. Do not remove them.
Something similar happens with unstyled: in 3.1 the title, the description and the buttons of those toasts kept part of the default styles. List these uses too.

f) toast.dismiss() plays the exit animation, so the toast stays in the DOM for 200 ms.

g) actionButtonStyle and cancelButtonStyle of a toast now override those of toastOptions. Before, it was the other way around.

h) Tests: look for the toasts in document.body instead of the element of the fixture, wait for the exit animation, and between tests call toast.dismiss() and wait 200 ms, because the toasts are shared by all the tests. The section around the toasts is always in the DOM, so do not use it to check that there are none.

## 4. Verify and report

Run the build, the linter and the tests of the project. Then tell me:

1. What you changed, by file.
2. What you were not sure about, or could not migrate.
3. What I should look at in the browser: custom icons, styles of the toasts, their position, and the loading toasts.`;
