/**
 * Shows an element over the rest of the top layer. Its order is the one in
 * which the elements were shown, so an open popover has to be shown again.
 *
 * The attribute is only set where popovers are supported, since environments
 * such as jsdom hide the popovers but cannot show them.
 */
export function moveToTopLayer(element: HTMLElement) {
  if (typeof element.showPopover !== 'function') return;

  element.setAttribute('popover', 'manual');
  if (element.matches(':popover-open')) element.hidePopover();
  element.showPopover();
}
