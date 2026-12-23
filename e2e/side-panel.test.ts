// The chat's side panel, which its button in the chat's top right corner and Ctrl+Shift+B
// open and close, which opens by itself as Claude reports a new commit until you close
// it, whose tabs, beside its button, switch between Artifacts and Performance, and whose
// left edge resizes it (see ui/src/components/claude-input/components/chat-side-panel/).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// A turn in which Claude commits a change (title) as sha, reports the commit, as the app's
// harness skill tells it to, and answers "Committed <sha>."
function committing(sha: string, title: string) {
  return new Turn()
    .call('bash-1', 'Bash', { command: `git commit -am "${title}"`, description: 'Commit the change' })
    .result('bash-1', `[main ${sha}] ${title}\n 1 file changed, 4 insertions(+), 1 deletion(-)`)
    .report('report-1', 'mcp-1', { kind: 'commit', sha, title, branch: 'main' })
    .reply(`Committed ${sha}.`).lines;
}

// Claude's turns: a fix committed, then a test for it.
const FIX = committing('3f2a9c1', 'Fix the sign-in redirect');
const FIX_TEST = committing('b71e04d', 'Test the sign-in redirect');

// The strip along the side panel's left edge that resizes it, the last on the page,
// after the sidebar's.
const EDGE = { selector: '.cursor-col-resize', nth: -1 };

// The side panel's Performance tab, an icon in its top right corner, named for screen
// readers as the sidebar's Performance row is named by its text.
const PERFORMANCE_TAB = { name: 'Performance', within: { selector: 'aside[aria-label="Side panel"]' } };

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

test('the side panel opens by itself as Claude reports a commit', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX] });

  // When
  await app.send('Fix the sign-in redirect, and commit it');
  await panel(app, true);
  await app.find('Committed 3f2a9c1.');

  // Then
  Screenshots.check({ 'side-panel-opens-itself': await app.screenshot() });
});

test("once you've closed the side panel, the next commit Claude reports leaves it closed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FIX, FIX_TEST] });
  await app.send('Fix the sign-in redirect, and commit it');
  await app.find('Committed 3f2a9c1.');
  await app.click('Close side panel');
  await panel(app, false);

  // When
  await app.send('Add a test for it, and commit that');
  await app.find('Committed b71e04d.');

  // Then
  Screenshots.check({ 'side-panel-stays-closed': await app.screenshot() });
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

test("the side panel's Performance tab says what will show there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t);

  // When
  await app.click(PERFORMANCE_TAB);
  await app.find(/what it takes from the computer, will show here/);

  // Then
  Screenshots.check({ 'side-panel-performance': await app.screenshot() });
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
