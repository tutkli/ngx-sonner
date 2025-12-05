import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'isHtml'})
export class IsHtmlPipe implements PipeTransform {
  transform(value: unknown): boolean {
    if (typeof value !== 'string') return false;
    const htmlRegex = /<\/?[a-z][\s\S]*>/i;
    return htmlRegex.test(value.trim());
  }
}
