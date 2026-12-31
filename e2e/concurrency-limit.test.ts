// A project's limit on its concurrent sessions. Once as many of them run as it allows, the
// next one you send a message in waits its turn, as an hourglass in the sidebar and a row in
// its chat say, and goes by itself once there's room, or as the app opens again. From its
// chat you can start it at once, past the limit, change the limit, or take back what waits;
// and your answer to what Claude asks waits its turn too (see "While a session waits its
// turn" in app/ui/src/components/claude-input/CLAUDE.md). Setting the limit, in the project's
// settings, is in projects.test.ts.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The sidebar, all of it.
const SIDEBAR = { selector: 'nav[aria-label="Sidebar"]' };

// The row at the end of the conversation while Claude works, which never holds still: its
// dots beat, a band of light sweeps its words, and its timer counts.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// The project's Folder field in its settings, found by its example, as it holds an absolute
// path, which differs from one run to the next.
const FOLDER = { selector: 'main input', pattern: /my-project$/ };

// A turn in which Claude runs the tests, which take a minute, and one that's over in twelve
// seconds, so that another session is in line by then even where the app is slow, as on
// GitHub's macOS runners.
const WORKING = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').reply('All 12 tests pass.').lines;
const ANSWERING = new Turn().thinking().wait(10_000).reply('The beds are watered.').lines;

// A turn in which Claude asks to edit notes.txt, and, once allowed, works on for a minute.
const EDIT = { file_path: 'notes.txt', old_string: 'one bed left untended since June.', new_string: 'every bed tended since the rota began.' };
const ASKING = new Turn()
  .call('edit-1', 'Edit', EDIT)
  .ask('ask-1', { tool_name: 'Edit', input: EDIT, description: 'notes.txt', tool_use_id: 'edit-1' })
  .wait(60_000)
  .result('edit-1', 'The file notes.txt has been updated.')
  .reply('I noted that every bed is tended now.').lines;

// A session's row in the sidebar, by its title, which the time since its last message,
// such as "now", follows once it has one.
function sessionRow(title: string) {
  return { selector: '[data-tab-row]', pattern: new RegExp(`^${title}( |$)`) };
}

// Folders with a project, Garden, that runs at most one session at a time, and three
// sessions in it, the first, Watering rota, open.
function garden(t: TestContext) {
  const folders = AppFolders.make(t);
  const tabs = ['Watering rota', 'Harvest supper', 'Herb bed'].map((title, index) => ({ id: index + 1, title, projectId: 1, renamed: true }));
  const project = { id: 1, name: 'Garden', path: folders.folder('garden'), open: true, maxConcurrentSessions: 1 };
  folders.sessions({ tabs, selectedId: 1, nextId: 4, projects: [project], nextProjectId: 2 });
  return folders;
}

// Sends text from the text box, and waits until the box has moved to the bottom of the
// chat, as it does after a chat's first message. Opened partway, another session would
// leave it there, partway up, when you came back.
async function sendAndSettle(app: App, text: string) {
  await app.send(text);
  await app.waitUntilStill({ name: 'Prompt' });
}

// Garden's app, whose claudes answer with turn, once Watering rota runs, and Harvest supper,
// which is open, waits its turn with a message.
async function waiting(t: TestContext, turn: TurnLine[] = WORKING) {
  const folders = garden(t);
  const app = await folders.startApp({ claude: [turn] });
  await sendAndSettle(app, 'Water the beds');
  await app.click(sessionRow('Harvest supper'));
  await sendAndSettle(app, 'Plan the supper');
  await app.find({ name: 'Next in line' });
  return { app, folders };
}

test('a session you send a message in waits its turn while its project runs as many sessions as it may', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await garden(t).startApp({ claude: [WORKING] });
  await sendAndSettle(app, 'Water the beds');
  await app.click(sessionRow('Harvest supper'));

  // When
  await sendAndSettle(app, 'Plan the supper');
  await app.find({ name: 'Next in line' });

  // Then
  Screenshots.check({ 'limit-waiting': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list', name: 'waiting-row-next-in-line', of: [{ selector: 'div:has(> span > span > span[role="status"])' }] }, { component: 'sidebar', name: 'sessions-waiting-their-turn', of: [SIDEBAR] }, { component: 'sidebar/components/session-list', name: 'in-a-project', of: [sessionRow('Watering rota'), sessionRow('Herb bed')] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'working', of: [sessionRow('Watering rota')] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'waiting-its-turn', of: [sessionRow('Harvest supper')] }, { component: 'sidebar/components/projects-section/components/project-item', name: 'session-waiting-its-turn', of: [{ selector: 'div:has(> [data-project-row])', pattern: /^Garden/ }] }] }) });
});

test("pointing at a waiting session's hourglass says where it is in line, and why it waits", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await waiting(t);
  await app.click(sessionRow('Herb bed'));
  await sendAndSettle(app, 'Plant the herbs');
  await app.find({ name: '2nd in line' });

  // When
  await app.hover({ selector: 'svg.lucide-hourglass', within: sessionRow('Herb bed') });
  await app.find({ pattern: /^2nd in line · max 1 concurrent session/ });

  // Then
  Screenshots.check({ 'limit-tooltip': await app.screenshot({ pointing: true, crops: [{ component: 'status-indicator', name: 'working-and-waiting-pointed-at', of: [sessionRow('Watering rota'), sessionRow('Herb bed'), { selector: '[data-side]', pattern: /^2nd in line/ }] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'waiting-its-turn-tooltip', of: [sessionRow('Herb bed'), { selector: '[data-radix-popper-content-wrapper]' }] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'delete-button', of: [{ name: 'Delete session', within: sessionRow('Herb bed') }] }] }) });
});

test('a message stays on the event bus while its session waits its turn', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await waiting(t);

  // When
  await app.click({ selector: 'button', name: 'Performance' });
  await app.click({ selector: '[role="tab"]', pattern: /^Events/ });
  await app.find({ selector: 'tr', pattern: /^MessageSentEvent/ });
  const messages = await app.texts({ selector: 'tr', pattern: /^MessageSentEvent/ });

  // Then
  // Harvest supper's, which waits its turn, over Watering rota's, which Claude works on.
  assert.deepEqual(messages.map((row) => row.includes('On the bus')), [true, false]);
});

test('a waiting session goes by itself once the one that runs is done', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await waiting(t, ANSWERING);

  // When
  await app.find({ name: 'The beds are watered.' });

  // Then
  Screenshots.check({ 'limit-gone': await app.screenshot() });
});

test('Start now runs a waiting session at once, past the limit', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await waiting(t);

  // When
  await app.click({ name: 'Start now' });
  await app.find({ pattern: /^Run the tests/ });

  // Then
  Screenshots.check({ 'limit-started': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test("Change limit, where a session waits, opens the project's settings on the limit, with Save in view", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await waiting(t);
  // So low that the page has to scroll to Save, past the folder's path under the project's name, which
  // a mask would have to cover.
  await app.resize(800, 556);

  // When
  await app.click({ name: 'Change limit' });
  await app.waitForFocus({ name: 'Max concurrent sessions' });

  // Then
  Screenshots.check({ 'limit-change': await app.screenshot({ mask: [FOLDER] }) });
});

test('raising the limit starts the session that waits', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await waiting(t);
  await app.click({ name: 'Change limit' });
  await app.waitForFocus({ name: 'Max concurrent sessions' });
  await app.type('2');

  // When
  await app.press('Enter');
  await app.find({ name: 'Saved' });
  // Back to the session's chat.
  await app.press('Escape');
  await app.find({ pattern: /^Run the tests/ });

  // Then
  Screenshots.check({ 'limit-started': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('Stop puts what waits back in the text box, with the message queued after it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await waiting(t);
  await app.send('And ask who cooks');
  await app.waitUntilStill({ name: 'And ask who cooks' });

  // When
  await app.click({ name: 'Stop waiting' });
  await app.waitUntilGone({ name: 'Next in line' });

  // Then
  Screenshots.check({ 'limit-taken-back': await app.screenshot() });
});

test('your answer to what Claude asks waits its turn too, while another session runs', { timeout: TIMEOUT }, async (t) => {
  // Given
  // Watering rota waits on you, which makes room for Harvest supper, which you allow.
  const app = await garden(t).startApp({ claude: [ASKING] });
  await sendAndSettle(app, 'Water the beds');
  await app.find({ name: 'Allow once' });
  await app.click(sessionRow('Harvest supper'));
  await sendAndSettle(app, 'Plan the supper');
  await app.click({ name: 'Allow once' });
  await app.waitUntilGone({ name: 'Allow once' });
  await app.click(sessionRow('Watering rota'));

  // When
  await app.click({ name: 'Allow once' });
  await app.find({ name: 'Next in line with your answer' });

  // Then
  Screenshots.check({ 'limit-answer-waits': await app.screenshot() });
});

test('a session that waited as the app closed goes once it opens again, as nothing else runs', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await waiting(t);
  await app.close();

  // When
  const again = await folders.startApp({ claude: [WORKING] });
  await again.find({ pattern: /^Run the tests/ });

  // Then
  Screenshots.check({ 'limit-reopened': await again.screenshot({ mask: [THINKING_ROW] }) });
});
