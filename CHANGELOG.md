## [4.0.0](https://github.com/tutkli/ngx-sonner/compare/v3.2.0...v4.0.0) (2026-12-25)

See the [migration guide](https://tutkli.github.io/ngx-sonner/migration), which includes a prompt for coding agents.

### ⚠ BREAKING CHANGES

* Angular 22 or later is required. Projects on Angular 19 to 21 can stay on 3.2 ([#53](https://github.com/tutkli/ngx-sonner/pull/53))
* The `hotKey`, `offset`, `dir`, `invert` and `containerAriaLabel` inputs of the toaster are removed. Set them with `provideSonner()` ([#65](https://github.com/tutkli/ngx-sonner/pull/65))
* The `componentProps` option is replaced with `inputs`. The components used as `icon` or `description` no longer receive them ([#65](https://github.com/tutkli/ngx-sonner/pull/65))
* The `ToasterProps` type is replaced with `SonnerConfig`, where every option is optional and `hotkey` is `hotKey` ([#65](https://github.com/tutkli/ngx-sonner/pull/65))
* `toastState`, `HeightT`, `ToastToDismiss` and `ToastProps` are no longer exported. Use the functions of `toast`, such as `toast.dismiss()` to close every toast and `toast.getToasts()` to read the open ones ([#55](https://github.com/tutkli/ngx-sonner/pull/55))
* The `loading-icon`, `success-icon`, `error-icon`, `info-icon` and `warning-icon` attributes are removed. Use an `ng-template` with `#loadingIcon`, `#successIcon`, `#errorIcon`, `#infoIcon` or `#warningIcon` ([#56](https://github.com/tutkli/ngx-sonner/pull/56))
* The `delete` option is removed. Use `toast.dismiss(id)` ([#57](https://github.com/tutkli/ngx-sonner/pull/57))
* `toast.dismiss()` plays the exit animation, so the toasts stay in the DOM for 200 ms. Wait for it in the tests that check that a toast is closed ([#57](https://github.com/tutkli/ngx-sonner/pull/57))
* Loading toasts no longer close automatically. Update them, dismiss them or set their `duration` ([#57](https://github.com/tutkli/ngx-sonner/pull/57))
* The toasts are rendered at the end of the body, so they no longer inherit the styles of the elements around the toaster. Set the `--ngx-sonner-*` variables on `:root` or `body`, or set `appendToBody` to `false` ([#61](https://github.com/tutkli/ngx-sonner/pull/61))
* The `ngx-sonner-toast` element is removed. Use the `[data-sonner-toast]` selector ([#56](https://github.com/tutkli/ngx-sonner/pull/56))
* The `data-rich-colors` attribute is set on each toast instead of on the list. Update the custom CSS that relies on it ([#60](https://github.com/tutkli/ngx-sonner/pull/60))
* The `--offset` and `--mobile-offset` variables are split by side, such as `--offset-top`, and `--swipe-amount` into `--swipe-amount-x` and `--swipe-amount-y`. Use the `offset` and `mobileOffset` options to change the offsets ([#59](https://github.com/tutkli/ngx-sonner/pull/59))
* The vertical offset on mobile is 16px instead of 20px. Use `mobileOffset` to change it ([#59](https://github.com/tutkli/ngx-sonner/pull/59))
* The toasts can also be swiped to the sides they are next to, and a slow swipe has to move them 45px instead of 20px. Use `swipeDirections` to limit the directions ([#59](https://github.com/tutkli/ngx-sonner/pull/59))
* `actionButtonStyle` and `cancelButtonStyle` of a toast override those of `toastOptions`. Remove them from the toast to keep the ones of `toastOptions` ([#56](https://github.com/tutkli/ngx-sonner/pull/56))
* The toasts no longer have `role="status"` nor `aria-live`, which is now set on their container, rendered even without toasts. Important toasts have `role="alert"`. Use `[data-sonner-toast]` to select the toasts ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Calling `toast()` with the `id` of a toast that is closing does not keep its previous options. Pass them again ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* A promise resolved with an `Error` shows the `error` message. Resolve it with another value to show the `success` one ([#60](https://github.com/tutkli/ngx-sonner/pull/60))

### Features

* Add `provideSonner()` to set the default options of the toasters, for the application or for a component ([#65](https://github.com/tutkli/ngx-sonner/pull/65))
* Check the types of the `inputs` of components with signal inputs ([#65](https://github.com/tutkli/ngx-sonner/pull/65))
* Add `ToastRef`, which the components inside a toast can inject to close it and read its id ([#58](https://github.com/tutkli/ngx-sonner/pull/58)), closes [#29](https://github.com/tutkli/ngx-sonner/issues/29) [#35](https://github.com/tutkli/ngx-sonner/issues/35)
* Show new toasts over open dialogs, and add `appendToBody` ([#61](https://github.com/tutkli/ngx-sonner/pull/61)), closes [#27](https://github.com/tutkli/ngx-sonner/issues/27)
* Animate `toast.dismiss()` ([#57](https://github.com/tutkli/ngx-sonner/pull/57)), closes [#28](https://github.com/tutkli/ngx-sonner/issues/28)
* Add `swipeDirections`, and dismiss the toasts with a short quick swipe ([#59](https://github.com/tutkli/ngx-sonner/pull/59))
* Add `gap` and `mobileOffset`, and accept an offset per side ([#59](https://github.com/tutkli/ngx-sonner/pull/59))
* Support several toasters, with the `id` of the toaster and the `toasterId` of the toasts ([#59](https://github.com/tutkli/ngx-sonner/pull/59))
* Pause the timers while the page is hidden ([#59](https://github.com/tutkli/ngx-sonner/pull/59))
* Accept toast options and async functions in `success` and `error` of `toast.promise()`, and a function as its `description` ([#60](https://github.com/tutkli/ngx-sonner/pull/60))
* Add `toast.getToasts()`, which returns the open toasts ([#60](https://github.com/tutkli/ngx-sonner/pull/60))
* Add `richColors` per toast, the `#closeIcon` template, `closeButton` and `closeButtonAriaLabel` in `toastOptions`, and the `icon` and `content` classes ([#60](https://github.com/tutkli/ngx-sonner/pull/60))
* Follow the direction of the document when it changes ([#65](https://github.com/tutkli/ngx-sonner/pull/65))

### Bug Fixes

* Return the focus and collapse the toasts when leaving them with the keyboard, and pause the timer of a toast focused with it ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Focus the newest toast with the shortcut, and allow an empty `hotKey` to disable it ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Prevent the focus on the toasts that are not visible, and hide the decorative icons from assistive technologies ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Resume the timers when a toast is removed while it is pressed ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Collapse the toasts after dragging out of one that cannot be swiped ([#68](https://github.com/tutkli/ngx-sonner/pull/68))
* Measure the toasts again when their content changes ([#55](https://github.com/tutkli/ngx-sonner/pull/55), [#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Replace the component of a custom toast that is updated with a message ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Support components as `success` and `error` of a promise, and keep the options of the promise toasts without a loading message ([#60](https://github.com/tutkli/ngx-sonner/pull/60))
* Show the error thrown by the function passed to `toast.promise()` ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Respect the `duration` of a loading toast that reuses the one of a settled promise ([#68](https://github.com/tutkli/ngx-sonner/pull/68))
* Call `onDismiss` only once when the close button is clicked twice ([#57](https://github.com/tutkli/ngx-sonner/pull/57))
* Apply the `loader` class ([#60](https://github.com/tutkli/ngx-sonner/pull/60))
* Fix the background of the cancel button in the dark theme ([#63](https://github.com/tutkli/ngx-sonner/pull/63))
* Include the license in the package ([#68](https://github.com/tutkli/ngx-sonner/pull/68))

## [3.2.0](https://github.com/tutkli/ngx-sonner/compare/v3.1.0...v3.2.0) (2026-12-25)

### Features

* add icon templates and containerAriaLabel, and fix reported toast bugs ([878dd54](https://github.com/tutkli/ngx-sonner/commit/878dd5470e39bb5b2d9e306f46643b1a47f8f01e)), closes [#45](https://github.com/tutkli/ngx-sonner/issues/45) [#50](https://github.com/tutkli/ngx-sonner/issues/50) [#34](https://github.com/tutkli/ngx-sonner/issues/34) [#49](https://github.com/tutkli/ngx-sonner/issues/49) [#47](https://github.com/tutkli/ngx-sonner/issues/47) [#41](https://github.com/tutkli/ngx-sonner/issues/41) [#39](https://github.com/tutkli/ngx-sonner/issues/39) [#38](https://github.com/tutkli/ngx-sonner/issues/38)

### Bug Fixes

* **docs:** copy the displayed snippet instead of the install command ([be60228](https://github.com/tutkli/ngx-sonner/commit/be60228600e3fd9c8634b4ff48f60debdf99edbc))

## [3.1.0](https://github.com/tutkli/ngx-sonner/compare/v3.0.0...v3.1.0) (2025-03-28)


### Features

* Introduce overrideable CSS variables with defaults for component styling ([59aeab9](https://github.com/tutkli/ngx-sonner/commit/59aeab94681f3db9eac322bdfba2997df0fbb6e6))

## [3.0.0](https://github.com/tutkli/ngx-sonner/compare/v2.0.2...v3.0.0) (2024-12-10)


### ⚠ BREAKING CHANGES

* minimal angular version is now v19

### Features

* update to angular v19 ([bf70b01](https://github.com/tutkli/ngx-sonner/commit/bf70b011a803bf7ac80817436e0c41b4d9967cc7))


### Bug Fixes

* toast remaining time is handled after render ([b19de68](https://github.com/tutkli/ngx-sonner/commit/b19de68a566eaf73ad3adce2a33873c52b3f36a9))


### Chores

* update package-lock.json ([7af1c9a](https://github.com/tutkli/ngx-sonner/commit/7af1c9a22818a3c2e932e350c3f8f5717e33c6bb))


### Refactoring

* replace effects with linkedSignals ([#32](https://github.com/tutkli/ngx-sonner/issues/32)) ([51b0a17](https://github.com/tutkli/ngx-sonner/commit/51b0a174faf004abac78dac309878b9f7170cd01))

## [2.0.2](https://github.com/tutkli/ngx-sonner/compare/v2.0.1...v2.0.2) (2024-08-23)


### Bug Fixes

* prioritize toast position over toaster's ([874f47d](https://github.com/tutkli/ngx-sonner/commit/874f47d6e6eeb6bdefa7fd170ead6a2f8c45436a))

## [2.0.1](https://github.com/tutkli/ngx-sonner/compare/v2.0.0...v2.0.1) (2024-06-13)


### Bug Fixes

* show correct icons when promise toast updates ([#22](https://github.com/tutkli/ngx-sonner/issues/22)) ([ac0d1b8](https://github.com/tutkli/ngx-sonner/commit/ac0d1b8dcf00dcc714b88b8b33861062fd527779))

## [2.0.0](https://github.com/tutkli/ngx-sonner/compare/v1.0.1...v2.0.0) (2024-06-11)


### ⚠ BREAKING CHANGES

* minimal angular version is now v18

### Features

* update to angular v18 ([2cc9c63](https://github.com/tutkli/ngx-sonner/commit/2cc9c634ac2d07d2d2b815a2a4f9a4c20317f19b))

## [1.0.1](https://github.com/tutkli/ngx-sonner/compare/v1.0.0...v1.0.1) (2024-06-11)


### Bug Fixes

* allow to render custom icons for toasts ([59c1aca](https://github.com/tutkli/ngx-sonner/commit/59c1aca734f399a4a4e0ad60fcccda7666a7b068)), closes [#10](https://github.com/tutkli/ngx-sonner/issues/10)


### Chores

* provide zoneless change detection support ([ca8066b](https://github.com/tutkli/ngx-sonner/commit/ca8066bfb7ec4e5480ac4c4e77d2a49621758ed2))
* remove polyfills from lib schema ([820e23b](https://github.com/tutkli/ngx-sonner/commit/820e23b6642ef8f622eb2abfa912f81f1c655639))
* update node version ([15f87a5](https://github.com/tutkli/ngx-sonner/commit/15f87a55977c0c0f46ed7be58081efe8a13b25e2))
* update nx ([c9774d1](https://github.com/tutkli/ngx-sonner/commit/c9774d1c8fe4b45a8469ab06c533e291f8328ec4))

## [1.0.0](https://github.com/tutkli/ngx-sonner/compare/v0.4.2...v1.0.0) (2024-04-16)


### ⚠ BREAKING CHANGES

* toast dissmisable field has been renamed to dismissible

### Features

* add closeButton property to toast options ([#17](https://github.com/tutkli/ngx-sonner/issues/17)) ([da3fdda](https://github.com/tutkli/ngx-sonner/commit/da3fdda0ab19c4b2bc15443f4f4656237c40f74e))


### Bug Fixes

* check toast dismissible value in toaster ([31bfc7b](https://github.com/tutkli/ngx-sonner/commit/31bfc7b539e4adad490075ad71bfdf782f3d27c9))
* dismissable renamed to dismissible ([8e30c20](https://github.com/tutkli/ngx-sonner/commit/8e30c203036db4ed26523fd33761ebf573fb2e02))
* dismissable renamed to dismissible ([a162a3f](https://github.com/tutkli/ngx-sonner/commit/a162a3f7b09db0df6bec1deb0f7ed879748d6b01))
* don't allow to swipe out a toast if it's not dismissible ([9502c43](https://github.com/tutkli/ngx-sonner/commit/9502c43602db965d2aa0f09b9e62925c7b1e3fc3))
* remove console log ([42a940b](https://github.com/tutkli/ngx-sonner/commit/42a940b522407328cba47f0bb70227797b483a75))

## [0.4.2](https://github.com/tutkli/ngx-sonner/compare/v0.4.1...v0.4.2) (2024-04-16)


### Bug Fixes

* access document only in browser ([#15](https://github.com/tutkli/ngx-sonner/issues/15)) ([308a56a](https://github.com/tutkli/ngx-sonner/commit/308a56a0c5cb383a7f6d61997a25b5549acd2a6c))

## [0.4.1](https://github.com/tutkli/ngx-sonner/compare/v0.4.0...v0.4.1) (2024-04-11)


### Bug Fixes

* hide close button on non dimissable toasts ([#12](https://github.com/tutkli/ngx-sonner/issues/12)) ([3d1b31a](https://github.com/tutkli/ngx-sonner/commit/3d1b31aa7071590f5b88b84fe06c086c9ef5260a))

## [0.4.0](https://github.com/tutkli/ngx-sonner/compare/v0.3.4...v0.4.0) (2024-04-01)


### Features

* use new signal queries ([#4](https://github.com/tutkli/ngx-sonner/issues/4)) ([bde803e](https://github.com/tutkli/ngx-sonner/commit/bde803efb543fbbbc4a812d6ebc19d4c595cd04a))


### Bug Fixes

* blurry toasts ([#6](https://github.com/tutkli/ngx-sonner/issues/6)) ([5ba650c](https://github.com/tutkli/ngx-sonner/commit/5ba650c58ecf1fa1f839c85fe0ebe5e825a72f65))
* preserve heights order when adding new toasts ([#8](https://github.com/tutkli/ngx-sonner/issues/8)) ([c7775a2](https://github.com/tutkli/ngx-sonner/commit/c7775a20f165bc39575afd599004e6cb3787859a))


### Chores

* remove nx cloud ([fe4a4d1](https://github.com/tutkli/ngx-sonner/commit/fe4a4d19c9b9d97f4af096e5bb909f04b0b0a777))
* sync package-lock.json ([ead7f75](https://github.com/tutkli/ngx-sonner/commit/ead7f7597326b1f2ea166fab1fa4efe1821831f8))
* sync package-lock.json ([bcf2f46](https://github.com/tutkli/ngx-sonner/commit/bcf2f468815d1974e621d4fd9e8918a39a8a0334))
* update nx ([ddc83fa](https://github.com/tutkli/ngx-sonner/commit/ddc83fa76da51f9d85dd4c2aa7eeb1cf8c1f029f))

## [0.3.4](https://github.com/tutkli/ngx-sonner/compare/v0.3.3...v0.3.4) (2024-03-07)


### Bug Fixes

* cleanup tests ([b241099](https://github.com/tutkli/ngx-sonner/commit/b241099e5d1c60f928aef361f4ce042feddbb945))
* move toast buttons style condition to toast component ([1ca7986](https://github.com/tutkli/ngx-sonner/commit/1ca79865520dabef8444667ef06f9edb1d919832))
* remove unused app ([e87c93c](https://github.com/tutkli/ngx-sonner/commit/e87c93c23aeab9c3d232878a010f713977ad188b))
* toast button styles ([b2d6118](https://github.com/tutkli/ngx-sonner/commit/b2d6118218572a22e3fa6e93d0ed556f3b7f4c47))

## [0.3.3](https://github.com/tutkli/ngx-sonner/compare/v0.3.2...v0.3.3) (2024-03-06)


### Bug Fixes

* toast styles via toastOptions ([0f593cb](https://github.com/tutkli/ngx-sonner/commit/0f593cb016aa45d2d9e5d04b8cc5e5a5f0e77d7f))

## [0.3.2](https://github.com/tutkli/ngx-sonner/compare/v0.3.1...v0.3.2) (2024-02-26)


### Bug Fixes

* toaster input types ([58de5e0](https://github.com/tutkli/ngx-sonner/commit/58de5e0dc105fa908d0d6c635fef7b22e0ab7e57))

## [0.3.1](https://github.com/tutkli/ngx-sonner/compare/v0.3.0...v0.3.1) (2024-02-26)


### Bug Fixes

* doc snippets ([0d7ab81](https://github.com/tutkli/ngx-sonner/commit/0d7ab813b21cd563566298bb656dabd09463cf22))
* lint errors ([a6f5efd](https://github.com/tutkli/ngx-sonner/commit/a6f5efd8e9cb0a531ee2f6fb93ae4713b6e42fd6))
* toast show correct theme when system is set ([d72dd88](https://github.com/tutkli/ngx-sonner/commit/d72dd88009aa3ac43285378116860eee3dc4287d))


### Chores

* add github templates ([5f88601](https://github.com/tutkli/ngx-sonner/commit/5f88601cd77454b69ed697392cd60a8f5a798168))
