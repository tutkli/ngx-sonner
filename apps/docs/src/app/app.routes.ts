import { Routes } from '@angular/router';
import { GUIDE_PAGES } from './guide/guide-pages';
import { Home } from './home/home';

const loadNotFound = () => import('./not-found').then(m => m.NotFound);

export const appRoutes: Routes = [
  { path: '', pathMatch: 'full', component: Home },
  {
    path: '',
    loadComponent: () => import('./guide/guide').then(m => m.Guide),
    children: GUIDE_PAGES.map(({ path, title, description, load }) => ({
      path,
      title,
      data: { description },
      loadComponent: load,
    })),
  },
  { path: '404', title: 'Page not found', loadComponent: loadNotFound },
  { path: '**', title: 'Page not found', loadComponent: loadNotFound },
];
