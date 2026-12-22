// The chat's side panel, which its button in the chat's top right corner and Ctrl+Shift+B
// open and close, and whose left edge resizes it (see
// ui/src/components/claude-input/components/chat-side-panel/).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

// The strip along the side panel's left edge that resizes it, the last on the page,
// after the sidebar's.
const EDGE = { selector: '.cursor-col-resize', nth: -1 };

// Waits until app's side panel is open, or closed. Closed, it waits past the chat's
// right edge, 8px in from the window's, where the chat hides it; open, it has slid in
// over the chat's right side.
function panel(app: App, open: boolean) {
  return app.until(`the side panel to ${open ? 'open' : 'close'}`, `document.querySelector('aside[aria-label="Side panel"]').getBoundingClientRect().left ${open ? '< innerWidth - 100' : '>= innerWidth - 8'}`);
}

// An app with its side panel open, wide enough, when wide asks, for the panel to grow,
// as it leaves the chat no less than 480px.
async function opened(t: TestContext, wide = false) {
  const app = await AppFolders.make(t).startApp();
  if (wide) await app.resize(1600, 600);
  await app.click('Open side panel');
  await panel(app, true);
  return app;
}

test("the side panel's button opens it, sliding in from the right", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click('Open side panel');
  await panel(app, true);

  // Then
  Screenshots.check({ 'side-panel-open': await app.screenshot() });
});

test('Ctrl+Shift+B closes the side panel', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t);

  // When
  await app.press('b', { ctrl: true, shift: true });
  await panel(app, false);

  // Then
  Screenshots.check({ 'side-panel-closed': await app.screenshot() });
});

test("dragging the side panel's left edge resizes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t, true);

  // When
  await app.drag(EDGE, { x: -80, y: 0 });

  // Then
  Screenshots.check({ 'side-panel-wider': await app.screenshot() });
});

test("double-clicking the side panel's edge takes it back to its starting width", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t, true);
  await app.drag(EDGE, { x: -80, y: 0 });

  // When
  await app.click(EDGE, { count: 2 });

  // Then
  Screenshots.check({ 'side-panel-reset': await app.screenshot() });
});
