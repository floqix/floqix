// The messages you send while Claude works, which wait their turn over the text box, to
// be edited, deleted, moved, or sent all at once when you stop Claude, and which wait for
// your next message once Claude runs into a problem (see
// app/ui/src/components/claude-input/components/text-box/components/queued-messages/).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The messages queued over the text box.
const QUEUE = { selector: '.queued-messages' };

// The last message of yours in the conversation.
const LAST_USER_MESSAGE = { selector: '[data-turn-start]', nth: -1 };

// The chat: its conversation, its text box and its side panel.
const CHAT = { selector: '[data-chat]' };

// The row at the end of the conversation while Claude works, which never holds still: its
// dots beat, a band of light sweeps its words, and its timer counts. The test waits for
// what it says before it takes its screenshot.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// An app whose Claude is running the tests, which take a minute, for the message it was
// sent, with messages, when given, sent after it, which wait in the queue; then, once
// stopped, it answers what waited.
async function queued(t: TestContext, messages: string[] = []) {
  const running = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').reply('All 12 tests pass.').lines;
  const answer = new Turn().thinking().reply('The build works and the docs are up to date.').lines;
  const app = await AppFolders.make(t).startApp({ claude: [running, answer] });
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  for (const message of messages) await sendToQueue(app, message);
  return app;
}

// Sends message while Claude works, and waits until it has settled in the queue, as a
// user sees it there before writing the next: the queue grows as it takes it in.
async function sendToQueue(app: App, message: string) {
  await app.send(message);
  await app.waitUntilStill({ name: message });
}

// An app whose Claude is running the tests for the message it was sent, with a message
// sent after it waiting in the queue, and runs into a problem as the tests end, eight
// seconds in, as when a request to the model fails; then it answers the messages after
// with the turns given (answers).
async function failingWithQueued(t: TestContext, answers: TurnLine[][] = []) {
  const failing = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(8_000).result('bash-1', 'All 12 tests passed.').error('API Error: 529 Overloaded').lines;
  const app = await AppFolders.make(t).startApp({ claude: [failing, ...answers] });
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  await sendToQueue(app, 'Then build it');
  return app;
}

test('messages sent while Claude works wait in a queue over the text box', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t);

  // When
  await sendToQueue(app, 'Then build it');
  await sendToQueue(app, 'And update the docs');
  await app.find({ name: '2 Queued Messages' });

  // Then
  Screenshots.check({ 'queue-waiting': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/queued-messages', name: 'two-waiting', of: [QUEUE] }, { component: 'claude-input/components/text-box', name: 'send-button-stop', of: [{ name: 'Stop turn' }] }, { component: 'claude-input', name: 'working-with-a-queue', of: [CHAT] }, { component: 'common', name: 'edit-button', of: [{ selector: 'button', name: 'Edit queued message', nth: 0 }] }, { component: 'common', name: 'delete-button', of: [{ selector: 'button', name: 'Delete queued message', nth: 0 }] }, { component: 'common', name: 'reorder-button', of: [{ selector: 'button', name: 'Drag to reorder queued message', nth: 0 }] }, { component: 'common', name: 'add-button', of: [{ selector: 'button', name: 'Add files or skills' }] }] }) });
});

test('a queued message edited in the text box keeps the change once Enter is pressed', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);
  await app.hover({ name: 'Then build it' });
  await app.click({ name: 'Edit queued message', nth: 0 });
  await app.find({ name: 'Editing queued message' });
  await app.press('End');
  await app.type(' and lint it');

  // When
  await app.press('Enter');
  await app.find({ name: 'Then build it and lint it' });

  // Then
  Screenshots.check({ 'queue-edited': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('deleting a queued message takes it out of the queue', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'Then deploy it', 'And update the docs']);
  await app.hover({ name: 'Then deploy it' });

  // When
  await app.click({ name: 'Delete queued message', nth: 1 });
  await app.waitUntilGone({ name: 'Then deploy it' });

  // Then
  Screenshots.check({ 'queue-deleted': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test("a queued message follows the pointer while it's dragged by its drag handle", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);
  await app.hover({ name: 'And update the docs' });

  // When
  await app.startDrag({ name: 'Drag to reorder queued message', nth: 1 }, { x: 0, y: -30 });

  // Then
  Screenshots.check({ 'queue-dragging': await app.screenshot({ pointing: true, mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/queued-messages', name: 'dragged', of: [QUEUE] }] }) });
});

test('dragging a queued message by its drag handle moves it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);
  await app.hover({ name: 'And update the docs' });

  // When
  await app.drag({ name: 'Drag to reorder queued message', nth: 1 }, { x: 0, y: -40 });

  // Then
  Screenshots.check({ 'queue-moved': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('folding the queue hides every queued message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);

  // When
  await app.click({ name: '2 Queued Messages' });
  await app.waitUntilGone({ name: 'Then build it' });

  // Then
  Screenshots.check({ 'queue-folded': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/queued-messages', name: 'folded', of: [QUEUE] }] }) });
});

test('Stop sends every queued message at once, as one message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);

  // When
  await app.click({ name: 'Stop turn' });
  await app.find({ name: 'The build works and the docs are up to date.' });

  // Then
  Screenshots.check({ 'queue-sent': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn/components/user-message', name: 'two-paragraphs', of: [LAST_USER_MESSAGE] }] }) });
});

test('once Claude runs into a problem, the queued messages wait, and the session is marked failed', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await failingWithQueued(t);

  // When
  await app.find({ name: 'Claude ran into a problem' });

  // Then
  Screenshots.check({ 'queue-held': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/queued-messages', name: 'held-after-a-problem', of: [QUEUE] }] }) });
});

test('after a problem, the next message you send goes first, and the queued ones go once Claude has answered it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const pickedUp = new Turn().thinking().reply('The tests pass now.').lines;
  const built = new Turn().thinking().reply('The build works.').lines;
  const app = await failingWithQueued(t, [pickedUp, built]);
  await app.find({ name: 'Claude ran into a problem' });

  // When
  await app.send('Pick up where you stopped');
  await app.find({ name: 'The build works.' });

  // Then
  Screenshots.check({ 'queue-held-resumed': await app.screenshot() });
});
