// Escape while Claude works, which stops Claude and sends the queued messages, wherever the
// keyboard focus is: in the text box, on the session's row in the sidebar, or on nothing, as
// after a click on a queued message (see app/ui/src/lib/keysPressedOutside.ts). And what takes
// Escape for itself, so that Claude works on: a session's name as you edit it, a session
// you're dragging, an image open large, a commit open in the side panel, and the side panel
// where it covers the chat. Stop, which sends the queue too, is in queue.test.ts.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { RightButton } from './lib/app/mouse-buttons/rightButton.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { RampImage } from './lib/rampImage.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The row of the session Claude works in, which its first message names.
const SESSION_ROW = { selector: '[data-tab-row]', pattern: /^Check the build/ };

const ANSWER = 'The build works and the docs are up to date.';

// A turn in which Claude runs the tests, which take a minute.
function runningTests() {
  return new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').reply('All 12 tests pass.');
}

// An app whose Claude is running the tests, with messages sent after it, which wait in the
// queue; once stopped, it answers them.
async function working(t: TestContext, messages: string[] = []) {
  const app = await AppFolders.make(t).startApp({ claude: [runningTests().lines, new Turn().thinking().reply(ANSWER).lines] });
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  for (const message of messages) {
    await app.send(message);
    await app.waitUntilStill({ name: message });
  }
  return app;
}

// The same, with the two messages that the screenshot of the queue, once sent, shows.
function queued(t: TestContext) {
  return working(t, ['Then build it', 'And update the docs']);
}

// Whether Claude was stopped in app: the row that ends a turn you stopped shows, or Stop
// has gone, as it does from the moment Claude is asked to stop.
async function isStopped(app: App) {
  const [stopped, stop] = [await app.texts({ name: 'You stopped Claude' }), await app.texts({ name: 'Stop turn' })];
  return stopped.length > 0 || stop.length === 0;
}

test('Escape in the text box sends every queued message at once, as Stop does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t);

  // When
  await app.press('Escape');
  await app.find({ name: ANSWER });

  // Then
  Screenshots.check({ 'queue-sent': await app.screenshot() });
});

test('Escape sends the queued messages after a click on one of them, which leaves the focus nowhere', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t);
  await app.click({ name: 'Then build it' });

  // When
  await app.press('Escape');
  await app.find({ name: ANSWER });

  // Then
  Screenshots.check({ 'queue-sent': await app.screenshot() });
});

test('Escape sends the queued messages after one is deleted, which takes the focused button with it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await working(t, ['Then build it', 'Then deploy it', 'And update the docs']);
  await app.hover({ name: 'Then deploy it' });
  await app.click({ name: 'Delete queued message', nth: 1 });
  await app.waitUntilGone({ name: 'Then deploy it' });

  // When
  await app.press('Escape');
  await app.find({ name: ANSWER });

  // Then
  Screenshots.check({ 'queue-sent': await app.screenshot() });
});

test('Escape sends the queued messages as you come back to the session from another, with the focus on its row', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t);
  await app.click({ name: 'New session' });
  await app.click(SESSION_ROW);
  await app.find({ name: '2 Queued Messages' });

  // When
  await app.press('Escape');
  await app.find({ name: ANSWER });

  // Then
  assert.deepEqual(await app.texts({ name: 'You stopped Claude' }), ['You stopped Claude']);
});

test('Escape as you rename a session only ends the edit, and Claude works on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await working(t);
  await app.click(SESSION_ROW, { button: new RightButton() });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Rename/ });
  await app.find({ selector: 'input' });

  // When
  await app.press('Escape');
  await app.find(SESSION_ROW);
  await app.screenshot({ mask: [{ selector: 'main' }] });

  // Then
  assert.equal(await isStopped(app), false);
});

test('Escape as you drag a session only puts it back, and Claude works on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await working(t);
  await app.click({ name: 'New session' });
  await app.click(SESSION_ROW);

  // When
  await app.dragAndPress(SESSION_ROW, { x: 0, y: 40 }, 'Escape');
  await app.screenshot({ mask: [{ selector: 'main' }] });

  // Then
  assert.equal(await isStopped(app), false);
});

test('Escape with an image open large only closes it, and Claude works on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const failure = folders.writeBytes(['files', 'failure.png'], RampImage.up());
  const app = await folders.startApp({ claude: [runningTests().lines] });
  await app.dropFiles({ name: 'Prompt' }, [failure]);
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  await app.click({ selector: 'button', name: 'Open failure.png' });
  await app.find({ selector: '[role="dialog"] img' });

  // When
  await app.press('Escape');
  await app.waitUntilGone({ selector: '[role="dialog"]' });

  // Then
  assert.equal(await isStopped(app), false);
});

test('Escape after a click on the text of an open commit goes back to the artifacts, and Claude works on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = runningTests();
  const committing = new Turn().report('report-1', 'mcp-1', { kind: 'commit', sha: '3f2a9c1', title: 'Fix the sign-in redirect', branch: 'main' });
  const app = await AppFolders.make(t).startApp({ claude: [committing.reply('Committed 3f2a9c1.').lines, turn.lines] });
  // Wide enough for the side panel to open by itself, beside the chat.
  await app.resize(1100, 600);
  await app.send('Commit the fix');
  await app.find({ name: 'Committed 3f2a9c1.' });
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  await app.click({ pattern: /Fix the sign-in redirect/, within: { selector: 'aside[aria-label="Side panel"]' } });
  await app.click({ selector: 'aside[aria-label="Side panel"] h2' });

  // When
  await app.press('Escape');
  await app.waitUntilGone({ name: 'Back to the artifacts' });

  // Then
  assert.equal(await isStopped(app), false);
});

test("Escape with the focus on the session's row closes a side panel that covers the chat, and Claude works on", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await working(t);
  await app.click({ name: 'Open side panel' });
  await app.click(SESSION_ROW);

  // When
  await app.press('Escape');
  await app.find({ name: 'Open side panel' });

  // Then
  assert.equal(await isStopped(app), false);
});
