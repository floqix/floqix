// The app as a whole: it starts as a user would the first time, looking as it does in the
// reference screenshot for this operating system (see lib/screenshots/screenshots.ts),
// goes on when a part of it crashes, which says so in its place (see
// app/ui/src/components/common/error-boundary/), and quits when its window closes, from the
// page, as its close button does, or from that button, where the page draws it. GitHub
// runs these on Windows, macOS and Linux (see .github/workflows/e2e.yml).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

// Each step that waits times out first, with a message that names it (see
// lib/app/app.ts), so a test's own time limit is only a backstop.
const TIMEOUT = 300_000;

// The message of what takes the place of a part that crashed.
const CRASH_MESSAGE = { selector: '[role="alert"] p', nth: 0 };

// The error under that message, in monospace.
const CRASH_ERROR = { selector: '[role="alert"] p', nth: 1 };

// Try again and Reload, under the error.
const CRASH_BUTTONS = { selector: '[role="alert"] div' };

// An app that opens with one session, whose saved title and messages are as given, such as
// something that isn't text, which the part of the app that draws them crashes on.
async function openedWith(t: TestContext, title: unknown, messages: object[]) {
  const folders = AppFolders.make(t);
  folders.sessions({ tabs: [{ id: 1, title }], selectedId: 1, nextId: 2, projects: [], nextProjectId: 1 }, { 1: { messages } });
  return folders.startApp();
}

test('the app starts as on a new machine, looking as it did', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);

  // When
  const app = await folders.startApp();

  // Then
  Screenshots.check({ app: await app.screenshot() });
});

test('a chat that crashes says so in its place, with the error, and the sidebar goes on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await openedWith(t, 'Plant the beds', [{ role: 'user', text: null, at: 0 }]);

  // When
  await app.find({ name: 'The app hit an unexpected error.' });

  // Then
  Screenshots.check({ 'app-chat-crashed': await app.screenshot({ crops: [{ component: 'common/error-boundary', name: 'chat-crashed', of: [CRASH_MESSAGE, CRASH_ERROR, CRASH_BUTTONS] }] }) });
});

test('a sidebar that crashes says so in its place, with the error, and the chat goes on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await openedWith(t, { text: 'Plant the beds' }, []);

  // When
  await app.find({ name: 'The app hit an unexpected error.' });

  // Then
  Screenshots.check({ 'app-sidebar-crashed': await app.screenshot({ crops: [{ component: 'common/error-boundary', name: 'sidebar-crashed', of: [CRASH_MESSAGE, CRASH_ERROR, CRASH_BUTTONS] }] }) });
});

test('the app quits, with code 0, when its window closes', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  const code = await app.close();

  // Then
  assert.equal(code, 0);
});

// Only Windows' title bar is the page's: other systems draw their own.
const titleBar = { timeout: TIMEOUT, skip: process.platform !== 'win32' && 'The page draws the title bar on Windows only.' };

test("the title bar's close button quits the app, where the page draws the title bar", titleBar, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  const code = await app.quitBy(() => app.click({ selector: 'button', name: 'Close' }));

  // Then
  assert.equal(code, 0);
});
