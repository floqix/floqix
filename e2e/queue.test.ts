// The messages you send while Claude works, which wait their turn over the text box, to
// be edited, deleted, moved, or sent all at once when you stop Claude (see
// ui/src/components/claude-input/components/text-box/components/queued-messages/).
import { test, type TestContext } from 'node:test';
import { Computer } from './lib/computer.ts';
import { Screenshots } from './lib/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// What the turn under way shows that changes each second, the timer on the row at the end
// of the conversation.
const THINKING_TIME = { selector: '.thinking-label ~ .tabular-nums' };

// An app whose Claude is running the tests, which take a minute, for the message it was
// sent, with messages, when given, sent after it, which wait in the queue; then, once
// stopped, it answers what waited.
async function queued(t: TestContext, messages: string[] = []) {
  const running = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').reply('All 12 tests pass.').lines;
  const answer = new Turn().thinking().reply('The build works and the docs are up to date.').lines;
  const app = await Computer.make(t).startApp({ claude: [running, answer] });
  await app.send('Check the build');
  await app.find(/^Run the tests/);
  for (const message of messages) await app.send(message);
  return app;
}

test('messages sent while Claude works wait in a queue over the text box', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t);

  // When
  await app.send('Then build it');
  await app.send('And update the docs');
  await app.find('2 Queued Messages');

  // Then
  Screenshots.check({ 'queue-waiting': await app.screenshot({ mask: [THINKING_TIME] }) });
});

test('a queued message edited in the text box keeps the change once Enter is pressed', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);
  await app.hover('Then build it');
  await app.click({ name: 'Edit queued message', nth: 0 });
  await app.find('Editing queued message');
  await app.press('End');
  await app.type(' and lint it');

  // When
  await app.press('Enter');
  await app.find('Then build it and lint it');

  // Then
  Screenshots.check({ 'queue-edited': await app.screenshot({ mask: [THINKING_TIME] }) });
});

test('deleting a queued message takes it out of the queue', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'Then deploy it', 'And update the docs']);
  await app.hover('Then deploy it');

  // When
  await app.click({ name: 'Delete queued message', nth: 1 });
  await app.gone('Then deploy it');

  // Then
  Screenshots.check({ 'queue-deleted': await app.screenshot({ mask: [THINKING_TIME] }) });
});

test('dragging a queued message by its grip moves it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);
  await app.hover('And update the docs');

  // When
  await app.drag({ name: 'Drag to reorder queued message', nth: 1 }, { x: 0, y: -40 });

  // Then
  Screenshots.check({ 'queue-moved': await app.screenshot({ mask: [THINKING_TIME] }) });
});

test('folding the queue hides every queued message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);

  // When
  await app.click('2 Queued Messages');
  await app.gone('Then build it');

  // Then
  Screenshots.check({ 'queue-folded': await app.screenshot({ mask: [THINKING_TIME] }) });
});

test('Stop sends every queued message at once, as one message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await queued(t, ['Then build it', 'And update the docs']);

  // When
  await app.click('Stop turn');
  await app.find('The build works and the docs are up to date.');

  // Then
  Screenshots.check({ 'queue-sent': await app.screenshot() });
});
