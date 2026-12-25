import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';

const SITE_NAME = 'ngx-sonner';
const DEFAULT_DESCRIPTION = 'An opinionated toast component for Angular.';

/** Sets the title and the description of the document from the active route. */
@Injectable({ providedIn: 'root' })
export class PageMetadata extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);

  override updateTitle(snapshot: RouterStateSnapshot) {
    const title = this.buildTitle(snapshot);
    this.title.setTitle(title ? `${title} | ${SITE_NAME}` : SITE_NAME);

    let route = snapshot.root;
    while (route.firstChild) route = route.firstChild;
    this.meta.updateTag({
      name: 'description',
      content: route.data['description'] ?? DEFAULT_DESCRIPTION,
    });
  }
}
