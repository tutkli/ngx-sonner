# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview

`ngx-sonner` is an Angular port of the React toast library [sonner](https://github.com/emilkowalski/sonner). Angular CLI workspace (pnpm, Node version in `.node-version`) with two projects:

- `libs/ngx-sonner`: the published library (Angular >= 22 peer dependency), built with `@angular/build:library`, which takes the entry point from `exports` in its `package.json`.
- `apps/docs`: the documentation site, prerendered and deployed to GitHub Pages. It imports the library from source through the `ngx-sonner` path alias in `tsconfig.json`, so library changes show up live when serving the docs.

## Commands

```bash
pnpm install
pnpm start:docs           # serve the docs app
pnpm build                # build library and docs
pnpm build:lib            # build only the library, into dist/libs/ngx-sonner
pnpm test                 # library tests (Vitest); watches in a terminal, add --watch=false to run once
pnpm test --filter="custom duration"   # tests whose name matches
pnpm test:browser         # tests in a real Chromium; see Conventions
pnpm lint                 # ESLint for both projects
pnpm prettify             # Prettier, also organizes imports; rewrites the whole repo
```

CI runs the build, both sets of library tests and lint.

## Architecture

**State is a module-level singleton, not an Angular service.** `state.ts` creates `toastState`, holding the `toasts` signal, and exports `toast`, a function with the type variants (`success`, `promise`, `custom`...) attached through `Object.assign`. This lets `toast()` be called outside any injection context. Consequences:

- A new `toast.*` method must be added to `createToastState()`'s return value and to the `Object.assign` call.
- Every `NgxSonnerToaster` instance reads the same state and renders the toasts whose `toasterId` is its `id`, so toasts created before the toaster exists are rendered once it does. On the server the toaster renders no toasts and its constructor calls `toastState.reset()`, since the state is shared between requests.
- `create()` reads its own signals with `untracked`, so that `toast()` can be called inside an `effect`.
- `toastState` is internal: `index.ts` lists the public API explicitly. Tests import it by relative path and must call `toastState.reset()` between cases.

**Rendering.** `NgxSonnerToaster` renders one `<ol>` per stack returned by `createStacks()` (`internal/stacks.ts`), which groups the toasts by position, with the toaster's own `position` first, and computes the offset of each one. The toaster passes its options down to `Toast`, whose host is the `<li>`, and there the per-toast options take priority.

**Configuration.** The options of a toaster are resolved by `resolveSettings()` (`internal/settings.ts`): its inputs, then `provideSonner` (`provide-sonner.ts`), then the default values. A new option goes in `SonnerConfig`; it is also an input only if it usually changes between toasters or at runtime. These inputs have no default value, so that `undefined` falls back to the configuration. The rest of the code reads `settings()`, never the inputs.

The `<section>` that contains the stacks is moved to the `<body>` (unless `appendToBody` is `false`) and shown as a manual popover, so that the toasts stay usable while a dialog hides the app root. It is moved to the top of the top layer whenever a toast is added (`internal/top-layer.ts`). Since Angular does not know that it was moved, the toaster removes it when destroyed. It is rendered even without toasts, because it is the live region that announces them. In tests, query the toasts from `document.body`.

**Heights.** CSS fixes the height of mounted toasts, so `Toast` measures its content after rendering, whenever its toast changes and when the content changes its size (`ResizeObserver`), and emits `heightChange`. The toaster keeps the heights; a toast without one, and one that is closing, take up no space in the stack.

**Toast lifecycle.** Calling `toast()` with an existing `id` replaces only that toast object in the state. `Toast` restarts its `ToastTimer` (`internal/toast-timer.ts`) when its toast changes, so the other toasts must keep their identity; promise toasts use the same path to go from loading to success/error. The timer is paused while the toaster is expanded, being interacted with or focused with the keyboard, or the page is hidden.

Every toast is closed with `toastState.dismiss()`, called by `Toast` (timer, swipe, buttons) and by `toast.dismiss()`. It marks the toast as `closing`, which starts the exit animation, and removes it from the state after `TIME_BEFORE_UNMOUNT`, even if no toaster is rendered. Calling `toast()` with its `id` in the meantime keeps it open, but without its previous options. `onDismiss` and `onAutoClose` are called by `Toast`, so `toast.dismiss()` does not call them.

The components rendered inside a toast can inject `ToastRef` (`toast-ref.ts`), provided by `Toast`. Its `dismiss()` does call `onDismiss`, like the close button.

**Styling is driven by data attributes and CSS variables.** The components set `data-*` attributes (`data-mounted`, `data-removed`, `data-expanded`...) and variables (`--offset`, `--toasts-before`, `--swipe-amount-x`...), and `toaster.css` implements all positioning, stacking and animation from them. It uses `ViewEncapsulation.None`, so its rules are global. Consumers can override the defaults through `--ngx-sonner-*` variables, so new themeable values should follow the same `var(--ngx-sonner-<name>, <default>)` pattern. Values such as `TIME_BEFORE_UNMOUNT` in `internal/constants.ts` must stay in sync with the CSS.

**Custom icons** are `ng-template`s (`#successIcon`, `#loadingIcon`...) that the toaster queries and passes to each toast through `iconTemplates`. `Toast` renders the default icon of the types without a template.

**Docs app.** `home/` has the sections of the home page and `guide/` the pages of the documentation, listed in `GUIDE_PAGES` (`guide-pages.ts`), which defines their routes, navigation and metadata. A page uses `docs-guide-page`, with a `docs-guide-section` for each heading, and shows its examples with `docs-examples`, which runs them, or `docs-code-block`. The toaster of the site reads its options from `ToasterOptions`; a page that changes them resets them when it is destroyed. The pages are rendered at build time, so they cannot use browser APIs while rendering.

## Conventions

- The code follows the [Angular style guide](https://angular.dev/style-guide): files and classes have no type suffixes (`toast.ts`, `Toast`), and `NgxSonnerToaster` only has a prefix because it is exported. Inputs, outputs and queries are `readonly`, the members used only by the template are `protected`, the methods are named after what they do rather than after the event, and the tests are next to the code they test.
- Components are standalone and `OnPush` (both the default, so they are not set) and signal-based (`input()`, `computed()`, `viewChild()`), with inline templates. Writable state derived from other signals uses `linkedSignal` rather than an `effect` that sets a signal. The library must work zoneless, which is the default for the docs app and the tests, so state that affects the view has to live in signals.
- Guard browser-only APIs with `isPlatformBrowser`, as the toaster does.
- Selector prefixes: `ngx-sonner` in the library, `docs` in the docs app.
- Tests use `TestBed` through the `render` helper in `src/testing/render.ts` and the `renderToaster` helper in `src/testing/toaster-host.ts`, which sets its options with `provideSonner`, with real timers (`sleep`).
- What jsdom cannot check (layout, real pointer events, the top layer) is tested in `*.browser.ts` files, which `pnpm test` does not run. They use the Chrome set in the `CHROME_BIN` environment variable or, without it, the one of `pnpm exec playwright install chromium`. The helpers in `src/testing/pointer.ts` send real mouse and touch input through the DevTools protocol.
- Document every change of the public API in the pages of `apps/docs/src/app/guide`, including the tables of `api.ts`. The README is only an introduction; `README.md` and `libs/ngx-sonner/README.md` share the same content, so update both.

## Releases

Releases are made with the `release` skill (`.claude/skills/release/SKILL.md`), whose steps can also be followed by hand. It proposes the version and changelog, commits them to `master` and runs the manual `release.yml` workflow, which publishes to npm and deploys the docs through `docs.yml`; the GitHub release is created afterwards. Publishing uses trusted publishing (OIDC), tied to that workflow's file name, so there is no npm token. The docs describe the published version, so they are not deployed on every push: run `docs.yml` by hand only for changes that apply to it. The published version is the one in `libs/ngx-sonner/package.json`; change it and `CHANGELOG.md` only as part of a release. Commits must follow Conventional Commits, since the version and changelog are based on them.
