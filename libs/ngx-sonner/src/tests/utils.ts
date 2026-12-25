import {
  EnvironmentProviders,
  inputBinding,
  Provider,
  Type,
} from '@angular/core';
import { TestBed } from '@angular/core/testing';

export function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

type RenderOptions = {
  inputs?: Record<string, unknown>;
  providers?: (Provider | EnvironmentProviders)[];
};

/**
 * Renders a component and returns helpers to query and use the DOM of the page,
 * since the toasts are rendered in the body.
 */
export async function render(
  component: Type<unknown>,
  { inputs = {}, providers = [] }: RenderOptions = {}
) {
  TestBed.configureTestingModule({ providers });
  const fixture = TestBed.createComponent(component, {
    bindings: Object.entries(inputs).map(([name, value]) =>
      inputBinding(name, () => value)
    ),
  });
  const host: HTMLElement = fixture.nativeElement;
  const container = document.body;
  await fixture.whenStable();

  const query = (selector: string) =>
    container.querySelector<HTMLElement>(selector);

  /** Finds the element whose own text, ignoring its children, is `text`. */
  const queryByText = (text: string) =>
    Array.from(container.querySelectorAll<HTMLElement>('*')).find(
      element =>
        Array.from(element.childNodes)
          .filter(node => node.nodeType === Node.TEXT_NODE)
          .map(node => node.textContent)
          .join('')
          .trim() === text
    ) ?? null;

  const click = async (element: HTMLElement | null) => {
    if (!element) throw new Error('There is no element to click');
    element.click();
    await fixture.whenStable();
  };

  return { fixture, host, container, query, queryByText, click };
}
