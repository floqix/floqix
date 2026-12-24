// A chat with Claude, with a stand-in for claude that calls no model (see AppOptions in
// lib/interfaces/): a message and its reply, the steps Claude took, stopping Claude,
// steering a message into its turn, a long message folded, the conversation's scrollbar,
// and the strip over it that keeps your last message in view (see
// ui/src/components/claude-input/ and the notes in its folders).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The line over each of Claude's answers, a fold when it took steps on the way.
const WORKED_FOR = { name: /^Worked for \d+s$/ };

// How long Claude worked, which, for claude's own stand-in, is its own, and for a turn
// you stopped, takes in how long the test took to stop it.
const WORKED_TIME = { name: /^\d+s$/, within: WORKED_FOR };

// A turn in which Claude answers text at once.
function answering(text: string) {
  return new Turn().thinking().reply(text).lines;
}

// A turn in which Claude runs the tests, which take a minute, long enough for whatever a
// test does while Claude works, then answers.
const RUNNING_TESTS = new Turn()
  .call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' })
  .wait(60_000)
  .result('bash-1', 'All 12 tests passed.')
  .reply('All 12 tests pass.').lines;

// An app whose Claude is running the tests (see RUNNING_TESTS) for the message it was
// sent, as the row at the end of the conversation says.
async function runningTests(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [RUNNING_TESTS] });
  await app.send('Check the build');
  await app.find(/^Run the tests/);
  return app;
}

// An app in which three messages have each had Claude's reply, a long one, for the
// conversation's scrollbar to have a tick for each, and for each message to have scrolled
// out of view by the end of its reply.
async function threeTurns(t: TestContext) {
  const replies = ['The beds are rented by the season.', 'The committee meets monthly.', 'The supper is in September.'];
  const app = await AppFolders.make(t).startApp({ claude: replies.map((reply) => answering(`${reply}\n\n${'More about it. '.repeat(60)}`)) });
  for (const [index, message] of ['Who rents the beds?', 'When does the committee meet?', 'When is the supper?'].entries()) {
    await app.send(message);
    await app.waitForCount(WORKED_FOR, index + 1);
  }
  await app.waitForCount({ selector: '[data-turn-index]' }, 3);
  return app;
}

// An app with a message of sixteen lines answered, folded to ten.
async function longMessage(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [answering('That is the whole list.')] });
  const lines = Array.from({ length: 16 }, (_, index) => `${index + 1}. Water the bed in row ${index + 1}`);
  await app.click('Prompt');
  await app.type(lines.join('\n'));
  await app.press('Enter');
  await app.find('That is the whole list.');
  // The conversation follows its end as the reply comes in.
  await app.waitUntilStill('Show more');
  return app;
}

test("a message gets Claude's reply, under how long Claude worked, and the session takes its name", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: true });

  // When
  await app.send('Sum up notes.txt');
  await app.find(/^The Elm Street community garden/);

  // Then
  // How long the stand-in took is its own, five seconds or six.
  Screenshots.check({ 'chat-reply': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('the steps Claude took open under how long it worked, each onto what it did', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: true });
  await app.send('Sum up notes.txt');
  await app.find(/^The Elm Street community garden/);

  // When
  await app.click({ selector: 'button', name: /^Worked for/ });
  await app.click({ selector: 'button', name: /^Read notes\.txt/ });
  await app.find(/The garden committee meets on the first Saturday/);

  // Then
  Screenshots.check({ 'chat-steps': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('Escape stops Claude, and the turn says it was interrupted', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await runningTests(t);

  // When
  await app.press('Escape');
  await app.find('The agent was interrupted by you');

  // Then
  Screenshots.check({ 'chat-stopped': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('Ctrl+C stops Claude as Escape does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await runningTests(t);

  // When
  await app.press('c', { ctrl: true });
  await app.find('The agent was interrupted by you');

  // Then
  Screenshots.check({ 'chat-stopped': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('a queued message steered into the turn under way is answered right after it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const reading = new Turn().call('read-1', 'Read', { file_path: 'notes.txt' }).wait(4_000).result('read-1', 'Garden notes').reply('The notes are about the garden.').lines;
  const app = await AppFolders.make(t).startApp({ claude: [reading, answering('Twenty-four beds.')] });
  await app.send('Read notes.txt');
  await app.find(/^Read(ing)? notes\.txt$/);
  await app.send('How many beds are there?');

  // When
  await app.click('Steer this queued message into the running turn');
  await app.waitForCount(WORKED_FOR, 2);

  // Then
  Screenshots.check({ 'chat-steered': await app.screenshot() });
});

test('a long message folds to ten lines, with Show more', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [answering('That is the whole list.')] });
  const lines = Array.from({ length: 16 }, (_, index) => `${index + 1}. Water the bed in row ${index + 1}`);
  await app.click('Prompt');
  await app.type(lines.join('\n'));

  // When
  await app.press('Enter');
  await app.find('That is the whole list.');

  // Then
  Screenshots.check({ 'chat-folded': await app.screenshot() });
});

test('Show more opens a long message whole', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await longMessage(t);

  // When
  await app.click('Show more');
  await app.find('Show less');

  // Then
  Screenshots.check({ 'chat-unfolded': await app.screenshot() });
});

test("pointing at a tick on the conversation's scrollbar shows its turn's message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);

  // When
  await app.hover({ selector: '[data-turn-index]', nth: 0 });
  await app.find({ name: 'Who rents the beds?', nth: -1 });

  // Then
  Screenshots.check({ 'chat-scrollbar': await app.screenshot({ pointing: true }) });
});

test("pressing a tick on the conversation's scrollbar takes you to its turn's message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);

  // When
  await app.click({ selector: '[data-turn-index]', nth: 0 });
  await app.find('Jump to latest');

  // Then
  Screenshots.check({ 'chat-first-turn': await app.screenshot() });
});

test('Jump to latest takes you back to the newest message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);
  await app.click({ selector: '[data-turn-index]', nth: 0 });

  // When
  await app.click('Jump to latest');
  await app.waitUntilGone('Jump to latest');

  // Then
  Screenshots.check({ 'chat-latest': await app.screenshot() });
});

test('your last message shows over the conversation once out of view, and clicks there take you back through your messages', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);
  await app.click('Go to your message: When is the supper?');

  // When
  await app.click('Go to your message: When does the committee meet?');
  await app.find('Go to your message: Who rents the beds?');

  // Then
  Screenshots.check({ 'chat-earlier-message': await app.screenshot() });
});

test('the arrows over the conversation go to the message before and to the next one', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);
  await app.click('Previous message');
  await app.click('Previous message');
  await app.click('Previous message');
  await app.waitUntilGone(/^Go to your message/);

  // When
  await app.click('Next message');
  await app.find('Go to your message: Who rents the beds?');

  // Then
  Screenshots.check({ 'chat-earlier-message': await app.screenshot() });
});

test('going to a message leaves the cursor in the text box', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);

  // When
  await app.click('Previous message');
  await app.find('Go to your message: When does the committee meet?');

  // Then
  const { focused } = await app.find('Prompt');
  assert.equal(focused, true);
});
