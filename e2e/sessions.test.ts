// The sessions in the sidebar: a new one, renamed or deleted from its menu or its trash,
// what Claude is doing in each, unread and read, the notification when one is done,
// dragging one into another place, folding the list, and the sessions coming back when
// the app starts again, with one it closed on while Claude worked (see
// app/ui/src/components/sidebar/ and the notes in its folders).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { RightButton } from './lib/app/mouse-buttons/rightButton.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The sidebar, all of it.
const SIDEBAR = { selector: 'nav[aria-label="Sidebar"]' };

// A menu that's open, such as a right-click menu.
const MENU = { selector: '[role="menu"]' };

// The tooltip of what the mouse points at, as Radix places it.
const TOOLTIP = { selector: '[data-radix-popper-content-wrapper]' };

// The sidebar's Sessions section, its heading and its sessions.
const SESSIONS_SECTION = { selector: 'section[aria-label="Sessions"]' };

// The dialog that's open, the first of them when one is over another.
const DIALOG = { selector: '[role="dialog"]' };

// The sidebar's Projects section, its heading, its projects and their sessions.
const PROJECTS_SECTION = { selector: 'section[aria-label="Projects"]' };

// A turn in which Claude answers text at once.
function answering(text: string) {
  return new Turn().thinking().reply(text).lines;
}

// A session's row in the sidebar, by its title, which the time since its last message,
// such as "now", follows once it has one.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', pattern: new RegExp(`^${title}( |$)`) };
}

// An app with the sessions titled more open beside its first, Session 1, such as Session
// 2, in order, the last of them the one shown.
async function sessions(t: TestContext, more: string[] = []) {
  const app = await AppFolders.make(t).startApp({ claude: [answering('The beds are watered.')] });
  for (const title of more) {
    await app.click({ name: 'New session' });
    await app.find(sessionRow(title));
  }
  return app;
}

// Sends text from the text box, and waits until the box has moved to the bottom of the
// chat, as it does after a chat's first message. Opened partway, another tab would leave
// it there, partway up, when you came back.
async function sendAndSettle(app: App, text: string) {
  await app.send(text);
  await app.waitUntilStill({ name: 'Prompt' });
}

// An app in which Claude answered Session 1's message while you were in Session 2.
async function answeredElsewhere(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [answering('The beds are watered.')] });
  await sendAndSettle(app, 'Water the beds');
  await app.click({ name: 'New session' });
  await app.find(sessionRow('Session 2'));
  await app.find({ pattern: /^Sessions, 1 unread$/ });
  return app;
}

test("the Sessions heading's + opens a new session, ready for a message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ name: 'New session' });
  await app.find(sessionRow('Session 2'));

  // Then
  Screenshots.check({ 'sessions-new': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel', name: 'side-panel-toggle-closed', of: [{ name: 'Open side panel' }] }, { component: '', name: 'centre-panel-new-chat', of: [CENTRE_PANEL] }, { component: 'sidebar', name: 'sessions', of: [SIDEBAR] }, { component: 'sidebar', name: 'section-heading', of: [{ selector: '[data-section-heading]', pattern: /^Sessions/ }] }, { component: 'sidebar', name: 'tasks-row', of: [{ selector: 'nav button', name: 'Tasks' }] }, { component: 'sidebar', name: 'skills-row', of: [{ selector: 'nav button', name: 'Skills' }] }, { component: 'sidebar', name: 'performance-row', of: [{ selector: 'nav button', name: 'Performance' }] }, { component: 'sidebar', name: 'settings-row', of: [{ selector: 'nav button', name: 'Settings' }] }, { component: 'sidebar/components/sessions-section', name: 'two-sessions', of: [SESSIONS_SECTION] }, { component: 'sidebar/components/sessions-section', name: 'new-session-button', of: [{ name: 'New session' }] }, { component: 'sidebar/components/session-list', name: 'two-sessions', of: [sessionRow('Session 1'), sessionRow('Session 2')] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'selected', of: [sessionRow('Session 2')] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'idle', of: [sessionRow('Session 1')] }, { component: 'sidebar/components/projects-section', name: 'empty', of: [PROJECTS_SECTION] }] }) });
});

test("a session's right-click menu offers Rename and Delete session", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2']);

  // When
  await app.click(sessionRow('Session 1'), { button: new RightButton() });
  await app.find({ selector: '[role="menuitem"]', name: 'Delete session' });

  // Then
  Screenshots.check({ 'sessions-menu': await app.screenshot({ pointing: true, crops: [{ component: 'sidebar', name: 'session-menu-open', of: [SIDEBAR, MENU] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'menu-open', of: [sessionRow('Session 1'), MENU] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'tab-menu', of: [MENU] }] }) });
});

test("Rename in a session's right-click menu turns its title into a field, the title selected", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2']);
  await app.click(sessionRow('Session 1'), { button: new RightButton() });

  // When
  await app.click({ selector: '[role="menuitem"]', name: 'Rename Session 1' });
  await app.waitForFocus({ selector: 'nav input' });

  // Then
  Screenshots.check({ 'sessions-renaming': await app.screenshot({ crops: [{ component: 'sidebar/components/session-list/components/sidebar-tab', name: 'renaming', of: [{ selector: 'nav div:has(> input)' }] }] }) });
});

test("Rename turns a session's title into a field, which keeps a new name on Enter", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2']);
  await app.click(sessionRow('Session 1'), { button: new RightButton() });
  await app.click({ selector: '[role="menuitem"]', name: 'Rename Session 1' });
  await app.find({ selector: 'input' });
  await app.type('Watering rota');

  // When
  await app.press('Enter');
  await app.find(sessionRow('Watering rota'));

  // Then
  Screenshots.check({ 'sessions-renamed': await app.screenshot() });
});

test("a session's trash asks first before it deletes the session", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2']);
  await app.hover(sessionRow('Session 1'));

  // When
  await app.click({ name: 'Delete session', within: sessionRow('Session 1') });
  await app.find({ name: 'Are you sure you want to delete this session?' });

  // Then
  Screenshots.check({ 'sessions-delete-asks': await app.screenshot({ crops: [{ component: 'sidebar/components/session-list/components/sidebar-tab', name: 'delete-asks', of: [DIALOG] }] }) });
});

test('Delete in the dialog deletes the session', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2']);
  await app.hover(sessionRow('Session 1'));
  await app.click({ name: 'Delete session', within: sessionRow('Session 1') });

  // When
  await app.click({ selector: 'button', name: 'Delete' });
  await app.waitUntilGone(sessionRow('Session 1'));

  // Then
  Screenshots.check({ 'sessions-deleted': await app.screenshot() });
});

test("a session Claude answers in while you're in another is marked unread, and its heading counts it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [answering('The beds are watered.')] });
  await sendAndSettle(app, 'Water the beds');

  // When
  await app.click({ name: 'New session' });
  await app.find({ pattern: /^Sessions, 1 unread$/ });

  // Then
  Screenshots.check({ 'sessions-unread': await app.screenshot({ crops: [{ component: 'status-indicator', name: 'unread-and-read', of: [sessionRow('Water the beds'), sessionRow('Session 2')] }, { component: 'sidebar', name: 'unread', of: [SIDEBAR] }, { component: 'sidebar', name: 'section-heading-unread', of: [{ selector: '[data-section-heading]', pattern: /^Sessions/ }] }, { component: 'sidebar', name: 'unread-count', of: [{ selector: '[data-section-heading] span', name: '1' }] }, { component: 'sidebar/components/sessions-section', name: 'unread', of: [SESSIONS_SECTION] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'unread-done', of: [sessionRow('Water the beds')] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'message-age', of: [{ selector: 'time', within: sessionRow('Water the beds') }] }] }) });
});

test("a notification says when Claude is done in a session while the window isn't focused", { timeout: TIMEOUT }, async (t) => {
  // Given
  // An app run hidden, as the tests run it, never has the focus, and says what it would
  // show rather than show it.
  const app = await AppFolders.make(t).startApp({ claude: [answering('The beds are watered.')] });

  // When
  await app.send('Water the beds');
  const line = await app.waitForPrinted(/Hidden, so not showing the notification/);

  // Then
  assert.match(line, /"Water the beds needs your input: Claude is waiting on you to continue\."$/);
});

test('opening an unread session marks it read', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredElsewhere(t);

  // When
  await app.click(sessionRow('Water the beds'));
  await app.find({ pattern: /^Sessions$/ });

  // Then
  Screenshots.check({ 'sessions-read': await app.screenshot() });
});

test("pointing at a session's row shows its trash, and at its indicator, the button that marks it unread", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredElsewhere(t);
  await app.click(sessionRow('Water the beds'));
  await app.click({ name: 'New session' });
  await app.find(sessionRow('Session 3'));

  // When
  await app.hover(sessionRow('Water the beds'));
  const row = await app.screenshot({ pointing: true, crops: [{ component: 'sidebar/components/session-list/components/sidebar-tab', name: 'hovered', of: [sessionRow('Water the beds')] }] });
  await app.hover({ name: 'Mark as unread', within: sessionRow('Water the beds') });
  await app.find(TOOLTIP);
  const button = await app.screenshot({ pointing: true, crops: [{ component: 'sidebar/components/session-list/components/sidebar-tab', name: 'mark-unread-button', of: [sessionRow('Water the beds'), TOOLTIP] }] });

  // Then
  Screenshots.check({ 'sessions-hovered': row, 'sessions-mark-unread': button });
});

test("the button over a read session's indicator marks it unread again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredElsewhere(t);
  await app.click(sessionRow('Water the beds'));
  await app.click({ name: 'New session' });
  await app.find(sessionRow('Session 3'));
  await app.hover(sessionRow('Water the beds'));

  // When
  await app.click({ name: 'Mark as unread', within: sessionRow('Water the beds') });
  await app.find({ pattern: /^Sessions, 1 unread$/ });

  // Then
  Screenshots.check({ 'sessions-marked-unread': await app.screenshot() });
});

test("a session's row follows the pointer while it's dragged, and the others make room for it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2', 'Session 3']);

  // When
  await app.startDrag(sessionRow('Session 3'), { x: 0, y: -36 });

  // Then
  Screenshots.check({ 'sessions-dragging': await app.screenshot({ pointing: true, crops: [{ component: 'common/reorder-list', name: 'item-dragged', of: [SESSIONS_SECTION] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'dragged', of: [sessionRow('Session 3')] }] }) });
});

test("a session's row dragged into another place stays there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2', 'Session 3']);

  // When
  await app.drag(sessionRow('Session 3'), { x: 0, y: -68 });

  // Then
  Screenshots.check({ 'sessions-moved': await app.screenshot() });
});

test("the Sessions heading's chevron folds its list away", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t, ['Session 2']);

  // When
  await app.click({ pattern: /^Sessions$/ });
  await app.waitUntilGone(sessionRow('Session 1'));

  // Then
  Screenshots.check({ 'sessions-folded': await app.screenshot({ crops: [{ component: 'sidebar', name: 'sessions-folded', of: [SIDEBAR] }, { component: 'sidebar', name: 'section-heading-folded', of: [{ selector: '[data-section-heading]', pattern: /^Sessions/ }] }, { component: 'sidebar/components/sessions-section', name: 'folded', of: [SESSIONS_SECTION] }] }) });
});

test('the sessions and their conversations come back when the app starts again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const first = await folders.startApp({ claude: [answering('The beds are watered.')] });
  await sendAndSettle(first, 'Water the beds');
  // Claude's text shows as it writes it, and the answer is the chat's, to be saved, once
  // its turn ends, as "Worked for" says.
  await first.find({ pattern: /^Worked for \d+s$/ });
  await first.click({ name: 'New session' });
  await first.find(sessionRow('Session 2'));
  await first.click(sessionRow('Water the beds'));
  await first.close();

  // When
  const again = await folders.startApp();
  await again.find({ name: 'The beds are watered.' });

  // Then
  Screenshots.check({ 'sessions-restored': await again.screenshot() });
});

test('a session the app closed on while Claude worked comes back marked failed, saying so, with its queued message waiting', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const testing = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').reply('All 12 tests pass.').lines;
  const first = await folders.startApp({ claude: [testing] });
  await sendAndSettle(first, 'Check the build');
  await first.find({ pattern: /^Run the tests/ });
  await first.send('Then build it');
  await first.waitUntilStill({ name: 'Then build it' });
  await first.close();

  // When
  const again = await folders.startApp();
  await again.find({ pattern: /The messages you'd queued will go once Claude has answered your next message\.$/ });

  // Then
  Screenshots.check({ 'sessions-cut-off': await again.screenshot({ crops: [{ component: 'sidebar/components/session-list/components/sidebar-tab', name: 'failed', of: [sessionRow('Check the build')] }] }) });
});

test("what's in the text box comes through a reload of the page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await sessions(t);
  await app.click({ name: 'Prompt' });
  await app.type('Now the herb bed');

  // When
  await app.reload();
  await app.find(sessionRow('Session 1'));

  // Then
  Screenshots.check({ 'sessions-reloaded': await app.screenshot() });
});
