import { Component, inject, Injectable, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { NgxSonnerToaster, provideSonner, toast } from 'ngx-sonner';
import { render, sleep } from '../testing/render';
import { toastState } from './state';

@Component({
  selector: 'ngx-sonner-inputs-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster
      closeButton
      visibleToasts="1"
      [position]="position()"
      [richColors]="richColors()"
      [toastOptions]="{ class: 'from-input' }" />
  `,
})
class InputsHost {
  readonly position = signal<'top-left' | undefined>('top-left');
  readonly richColors = signal<boolean | undefined>(undefined);
}

@Component({
  selector: 'ngx-sonner-component-config-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster />
  `,
  providers: [provideSonner({ position: 'top-center' })],
})
class ComponentConfigHost {}

@Injectable({ providedIn: 'root' })
class Labels {
  readonly notifications = signal('Notifications');
}

describe('provideSonner', () => {
  beforeEach(() => {
    toastState.reset();
  });

  it('should give priority to the inputs of the toaster', async () => {
    const { fixture, query } = await render(InputsHost, {
      providers: [
        provideSonner({
          position: 'bottom-left',
          richColors: true,
          closeButton: false,
          visibleToasts: 5,
          toastOptions: { class: 'from-config', descriptionClass: 'kept' },
        }),
      ],
    });
    toast('Back', { duration: Infinity });
    toast('Front', { duration: Infinity, description: 'Description' });
    await sleep(50);

    const element = () => query('[data-front="true"]')?.dataset;
    expect(element()).toMatchObject({
      yPosition: 'top',
      xPosition: 'left',
      richColors: 'true',
    });
    expect(query('[data-close-button]')).not.toBeNull();
    expect(query('[data-front="false"]')?.dataset['visible']).toBe('false');
    expect(query('.from-config')).toBeNull();
    expect(query('.from-input .kept')).not.toBeNull();

    const host = fixture.componentInstance as InputsHost;
    host.position.set(undefined);
    host.richColors.set(false);
    await fixture.whenStable();
    expect(element()).toMatchObject({
      yPosition: 'bottom',
      xPosition: 'left',
      richColors: 'false',
    });
  });

  it('should update the options that read signals', async () => {
    const { fixture, query } = await render(ComponentWithoutConfigHost, {
      providers: [
        provideSonner(() => ({
          containerAriaLabel: inject(Labels).notifications(),
        })),
      ],
    });
    const label = () =>
      query('[data-sonner-container]')?.getAttribute('aria-label');
    expect(label()).toBe('Notifications');

    TestBed.inject(Labels).notifications.set('Avisos');
    await fixture.whenStable();
    expect(label()).toBe('Avisos');
  });

  it('should configure only the toasters inside a component', async () => {
    const { query } = await render(ComponentConfigHost, {
      providers: [provideSonner({ position: 'bottom-left' })],
    });
    toast('Toast');
    await sleep(50);

    expect(query('ol')?.dataset).toMatchObject({
      yPosition: 'top',
      xPosition: 'center',
    });
  });
});

@Component({
  selector: 'ngx-sonner-without-config-test',
  imports: [NgxSonnerToaster],
  template: `
    <ngx-sonner-toaster />
  `,
})
class ComponentWithoutConfigHost {}
