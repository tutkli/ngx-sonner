import { Type } from '@angular/core';

export type GuidePageInfo = {
  path: string;
  title: string;
  description: string;
  load: () => Promise<Type<unknown>>;
};

/** Pages of the guide, in the order of the navigation. */
export const GUIDE_PAGES: GuidePageInfo[] = [
  {
    path: 'installation',
    title: 'Installation',
    description: 'Add ngx-sonner to an application and render the first toast.',
    load: () => import('./installation').then(m => m.InstallationPage),
  },
  {
    path: 'toasts',
    title: 'Toasts',
    description: 'Create, update and close toasts with the toast() function.',
    load: () => import('./toasts').then(m => m.ToastsPage),
  },
  {
    path: 'toaster',
    title: 'Toaster',
    description: 'Configure where and how the toasts are rendered.',
    load: () => import('./toaster').then(m => m.ToasterPage),
  },
  {
    path: 'styling',
    title: 'Styling',
    description:
      'Change the look of the toasts with classes, CSS variables or Tailwind CSS.',
    load: () => import('./styling').then(m => m.StylingPage),
  },
  {
    path: 'custom-components',
    title: 'Custom components',
    description: 'Render your own components inside the toasts.',
    load: () => import('./custom-components').then(m => m.CustomComponentsPage),
  },
  {
    path: 'accessibility',
    title: 'Accessibility',
    description:
      'How the toasts work with the keyboard, screen readers and dialogs.',
    load: () => import('./accessibility').then(m => m.AccessibilityPage),
  },
  {
    path: 'api',
    title: 'API',
    description: 'Functions, components, options and types of ngx-sonner.',
    load: () => import('./api').then(m => m.ApiPage),
  },
  {
    path: 'migration',
    title: 'Migration to version 4',
    description:
      'Changes needed to update from version 3, by hand or with a coding agent.',
    load: () => import('./migration').then(m => m.MigrationPage),
  },
];
