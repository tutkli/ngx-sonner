import { cdp } from 'vitest/browser';

type Point = { x: number; y: number };

type Session = {
  send(method: string, params: Record<string, unknown>): Promise<unknown>;
};

const STEPS = 5;

function send(method: string, params: Record<string, unknown>) {
  return (cdp() as unknown as Session).send(method, params);
}

/** Converts a point of the tests' iframe, which can be scaled, to the page's. */
function toPage({ x, y }: Point): Point {
  const frame = window.frameElement;
  if (!frame) return { x, y };

  const { left, top, width } = frame.getBoundingClientRect();
  const scale = width / window.innerWidth;
  return { x: left + x * scale, y: top + y * scale };
}

function sendMouse(type: string, point: Point, params = {}) {
  return send('Input.dispatchMouseEvent', {
    type,
    ...toPage(point),
    pointerType: 'mouse',
    ...params,
  });
}

function sendTouch(type: string, points: Point[]) {
  return send('Input.dispatchTouchEvent', {
    type,
    touchPoints: points.map(toPage),
  });
}

function getPath(from: Point, by: Point): Point[] {
  return Array.from({ length: STEPS }, (_, index) => ({
    x: from.x + (by.x * (index + 1)) / STEPS,
    y: from.y + (by.y * (index + 1)) / STEPS,
  }));
}

export function getCenter(element: Element): Point {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left + width / 2, y: top + height / 2 };
}

/** Whether the center of an element can be clicked. */
export function isOnTop(element: Element) {
  const { x, y } = getCenter(element);
  return element.contains(document.elementFromPoint(x, y));
}

/** Moves the mouse with real input events, unlike the ones of `dispatchEvent`. */
export function moveMouse(point: Point) {
  return sendMouse('mouseMoved', point);
}

export async function clickAt(point: Point) {
  await moveMouse(point);
  await sendMouse('mousePressed', point, { button: 'left', clickCount: 1 });
  await sendMouse('mouseReleased', point, { button: 'left', clickCount: 1 });
}

export async function dragWithMouse(from: Point, by: Point) {
  const button = { button: 'left', buttons: 1, clickCount: 1 };
  await moveMouse(from);
  await sendMouse('mousePressed', from, button);
  for (const point of getPath(from, by)) {
    await sendMouse('mouseMoved', point, button);
  }
  await sendMouse(
    'mouseReleased',
    { x: from.x + by.x, y: from.y + by.y },
    button
  );
}

export async function dragWithTouch(from: Point, by: Point) {
  await sendTouch('touchStart', [from]);
  for (const point of getPath(from, by)) await sendTouch('touchMove', [point]);
  await sendTouch('touchEnd', []);
}
