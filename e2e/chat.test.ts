// A chat with Claude, with a mock claude that calls no model (see AppOptions in
// lib/interfaces/): a message and its reply, with when each came, what the row at the end
// says Claude is doing meanwhile, the steps Claude took, stopping Claude, steering a message
// into its turn, a long message folded, the conversation's scrollbar, and the bar over it
// that keeps your last message in view (see app/ui/src/components/claude-input/ and the notes
// in its folders).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The chat: its conversation, its text box and its side panel.
const CHAT = { selector: '[data-chat]' };

// The conversation, above the text box.
const CONVERSATION = { selector: '[role="log"][aria-label="Conversation"]' };

// The Roll back button under the last turn.
const LAST_ROLL_BACK = { name: 'Roll back to here', nth: -1 };

// The Fork button under the last reply, the end of its row of buttons.
const LAST_FORK = { pattern: /^Fork this session/, nth: -1 };

// The Copy button under the last reply, the start of its row of buttons.
const LAST_COPY = { name: 'Copy message as Markdown', nth: -1 };

// A message of yours in the conversation, with the files sent with it.
const USER_MESSAGE = { selector: '[data-turn-start]' };

// The conversation's scrollbar, with a tick for each turn.
const MINIMAP = { selector: '[role="scrollbar"][aria-label="Conversation scrollbar"]' };

// The bar over the conversation that keeps your last message in view, with its arrows.
const LAST_PROMPT_BAR = { selector: 'nav[aria-label="Your messages"]' };

// The send button, at the end of the text box's row of tools.
const SEND_BUTTON = { selector: 'button', name: 'Send message' };

// The model picker in the text box's row of tools.
const MODEL_PICKER = { selector: 'button', pattern: /^Model: / };

// The effort picker in the text box's row of tools.
const EFFORT_PICKER = { selector: 'button', pattern: /^Effort: / };

// The line over each of Claude's answers, a fold when it took steps on the way.
const WORKED_FOR = { pattern: /^Worked for \d+s$/ };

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

// A turn in which Claude thinks for as long as a test takes, and one in which it runs the tests
// for as long.
const STILL_THINKING = new Turn().wait(TIMEOUT).reply('All 12 tests pass.').lines;
const STILL_TESTING = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(TIMEOUT).reply('All 12 tests pass.').lines;

// The row at the end of the conversation while Claude works, and how long it has worked, at
// the row's end, which counts up each second.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };
const THINKING_TIME = { selector: '.thinking-label ~ .tabular-nums' };

// Has the page under reduced motion, whatever the machine is set to: that row looks different
// there than with its animations stopped.
const REDUCED_MOTION = ['--force-prefers-reduced-motion'];

// Waits until that row in app says what Claude is doing (doing), and has the time there stand
// still at two digits, as in the reference screenshots, however long the test takes: a mask hides
// the time, but not how wide it is.
async function waitForThinkingRow(app: App, doing: RegExp) {
  await app.find({ ...THINKING_ROW, pattern: doing });
  await app.pauseClock();
  await app.advanceClock(10_000);
  await app.find({ ...THINKING_TIME, pattern: /^\d\ds$/ });
}

// An app whose Claude is running the tests (see RUNNING_TESTS) for the message it was
// sent, as the row at the end of the conversation says.
async function runningTests(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [RUNNING_TESTS] });
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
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
  await app.click({ name: 'Prompt' });
  await app.type(lines.join('\n'));
  await app.press('Enter');
  await app.find({ name: 'That is the whole list.' });
  // The conversation follows its end as the reply comes in.
  await app.waitUntilStill({ name: 'Show more' });
  return app;
}

test("a message gets Claude's reply, under how long Claude worked, and the session takes its name", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ summingClaude: true });

  // When
  await app.send('Sum up notes.txt');
  await app.find({ pattern: /^The Elm Street community garden/ });

  // Then
  // How long the mock took is its own, five seconds or six.
  Screenshots.check({ 'chat-reply': await app.screenshot({ crops: [{ component: 'claude-input', name: 'conversation', of: [CHAT] }, { component: 'claude-input/components/message-list', name: 'reply', of: [CONVERSATION] }, { component: 'claude-input/components/message-list/components/turn/components/reply-actions', name: 'under-a-reply', of: [LAST_COPY, LAST_FORK] }, { component: 'claude-input/components/message-list/components/last-prompt-bar', name: 'one-message', of: [LAST_PROMPT_BAR] }, { component: 'claude-input/components/text-box', name: 'send-button-nothing-to-send', of: [SEND_BUTTON] }, { component: 'claude-input/components/text-box', name: 'mic-button', of: [{ name: 'Dictate your prompt' }] }, { component: 'claude-input/components/text-box/components/model-picker', name: 'closed', of: [MODEL_PICKER] }, { component: 'claude-input/components/text-box/components/effort-picker', name: 'closed-max-warning', of: [EFFORT_PICKER] }, { component: 'common/copy-button', name: 'idle', of: [{ selector: 'button', name: 'Copy message as Markdown' }] }] }) });
});

test("pointing at your message shows when you sent it, and at Claude's reply, when it came", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [answering('The beds are watered.')] });
  await app.send('How are the beds?');
  await app.find(WORKED_FOR);

  // When
  await app.hover({ selector: '[data-turn-start] p' });
  const message = await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/message-list/components/turn/components/user-message', name: 'hovered', of: [USER_MESSAGE] }] });
  await app.hover({ selector: 'p', name: 'The beds are watered.' });
  const reply = await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/message-list/components/turn/components/reply-actions', name: 'hovered', of: [LAST_COPY, { selector: 'time', nth: -1 }] }] });

  // Then
  Screenshots.check({ 'chat-message-hovered': message, 'chat-reply-hovered': reply });
});

test('while Claude thinks, the conversation ends in a row that says so, and how long Claude has worked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [STILL_THINKING], args: REDUCED_MOTION });

  // When
  await app.send('Check the build');
  await waitForThinkingRow(app, /^Thinking/);

  // Then
  Screenshots.check({ 'chat-thinking': await app.screenshot({ mask: [THINKING_TIME], crops: [{ component: 'claude-input/components/message-list/components/thinking-row', name: 'thinking', of: [THINKING_ROW] }] }) });
});

test('while Claude runs a command, the conversation ends in a row that names it, and says how long Claude has worked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [STILL_TESTING], args: REDUCED_MOTION });

  // When
  await app.send('Check the build');
  await waitForThinkingRow(app, /^Run the tests/);

  // Then
  Screenshots.check({ 'chat-running-a-command': await app.screenshot({ mask: [THINKING_TIME], crops: [{ component: 'claude-input/components/message-list/components/thinking-row', name: 'running-a-command', of: [THINKING_ROW] }] }) });
});

test('the steps Claude took open under how long it worked, each onto what it did', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ summingClaude: true });
  await app.send('Sum up notes.txt');
  await app.find({ pattern: /^The Elm Street community garden/ });

  // When
  await app.click({ selector: 'button', pattern: /^Worked for/ });
  await app.click({ selector: 'button', pattern: /^Read notes\.txt/ });
  await app.find({ pattern: /The garden committee meets on the first Saturday/ });

  // Then
  Screenshots.check({ 'chat-steps': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list', name: 'steps-open', of: [CONVERSATION] }, { component: 'claude-input/components/message-list/components/turn-steps/components/step-run/components/step-row', name: 'tool-open', of: [{ selector: 'div.min-w-0.max-w-full:has(> button[aria-expanded="true"])', pattern: /^Read notes\.txt/ }] }] }) });
});

test('Escape stops Claude, and the turn says it was interrupted', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await runningTests(t);

  // When
  await app.press('Escape');
  await app.find({ name: 'You stopped Claude' });

  // Then
  Screenshots.check({ 'chat-stopped': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'turn-stopped', of: [{ name: 'You stopped Claude' }, LAST_ROLL_BACK, LAST_FORK] }, { component: 'claude-input/components/message-list/components/turn/components/reply-actions', name: 'after-a-stop', of: [LAST_ROLL_BACK, LAST_FORK] }] }) });
});

test('Ctrl+C stops Claude as Escape does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await runningTests(t);

  // When
  await app.press('c', { ctrl: true });
  await app.find({ name: 'You stopped Claude' });

  // Then
  Screenshots.check({ 'chat-stopped': await app.screenshot() });
});

test('a queued message steered into the turn under way is answered right after it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const reading = new Turn().call('read-1', 'Read', { file_path: 'notes.txt' }).wait(4_000).result('read-1', 'Garden notes').reply('The notes are about the garden.').lines;
  const app = await AppFolders.make(t).startApp({ claude: [reading, answering('Twenty-four beds.')] });
  await app.send('Read notes.txt');
  await app.find({ pattern: /^Read(ing)? notes\.txt$/ });
  await app.send('How many beds are there?');

  // When
  await app.click({ name: 'Steer this queued message into the running turn' });
  await app.waitForCount(WORKED_FOR, 2);

  // Then
  Screenshots.check({ 'chat-steered': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list', name: 'steered', of: [CONVERSATION] }] }) });
});

test('a long message folds to ten lines, with Show more', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [answering('That is the whole list.')] });
  const lines = Array.from({ length: 16 }, (_, index) => `${index + 1}. Water the bed in row ${index + 1}`);
  await app.click({ name: 'Prompt' });
  await app.type(lines.join('\n'));

  // When
  await app.press('Enter');
  await app.find({ name: 'That is the whole list.' });

  // Then
  Screenshots.check({ 'chat-folded': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn/components/user-message/components/message-fold', name: 'folded', of: [USER_MESSAGE] }] }) });
});

test('Show more opens a long message whole', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await longMessage(t);

  // When
  await app.click({ name: 'Show more' });
  await app.find({ name: 'Show less' });

  // Then
  Screenshots.check({ 'chat-unfolded': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn/components/user-message/components/message-fold', name: 'unfolded', of: [USER_MESSAGE] }] }) });
});

test("pointing at a tick on the conversation's scrollbar shows its turn's message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);

  // When
  await app.hover({ selector: '[data-turn-index]', nth: 0 });
  await app.find({ name: 'Who rents the beds?', nth: -1 });

  // Then
  Screenshots.check({ 'chat-scrollbar': await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/message-list/components/turn-minimap', name: 'preview', of: [MINIMAP, { selector: '[role="tooltip"]', within: MINIMAP }] }] }) });
});

test("pressing a tick on the conversation's scrollbar takes you to its turn's message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);

  // When
  await app.click({ selector: '[data-turn-index]', nth: 0 });
  await app.find({ name: 'Jump to latest' });

  // Then
  Screenshots.check({ 'chat-first-turn': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list', name: 'jump-to-latest', of: [{ name: 'Jump to latest' }] }, { component: 'claude-input/components/message-list/components/turn-minimap', name: 'three-turns', of: [MINIMAP] }, { component: 'claude-input/components/message-list/components/last-prompt-bar', name: 'arrows-only', of: [LAST_PROMPT_BAR] }] }) });
});

test('Jump to latest takes you back to the latest message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);
  await app.click({ selector: '[data-turn-index]', nth: 0 });

  // When
  await app.click({ name: 'Jump to latest' });
  await app.waitUntilGone({ name: 'Jump to latest' });

  // Then
  Screenshots.check({ 'chat-latest': await app.screenshot() });
});

test('your last message shows over the conversation once out of view, and clicks there take you back through your messages', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);
  await app.click({ name: 'Go to your message: When is the supper?' });

  // When
  await app.click({ name: 'Go to your message: When does the committee meet?' });
  await app.find({ name: 'Go to your message: Who rents the beds?' });

  // Then
  Screenshots.check({ 'chat-earlier-message': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/last-prompt-bar', name: 'one-of-three', of: [LAST_PROMPT_BAR] }] }) });
});

test('the arrows over the conversation go to the message before and to the next one', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);
  await app.click({ name: 'Previous message' });
  await app.click({ name: 'Previous message' });
  await app.click({ name: 'Previous message' });
  await app.waitUntilGone({ pattern: /^Go to your message/ });

  // When
  await app.click({ name: 'Next message' });
  await app.find({ name: 'Go to your message: Who rents the beds?' });

  // Then
  Screenshots.check({ 'chat-earlier-message': await app.screenshot() });
});

test('going to a message leaves the cursor in the text box', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await threeTurns(t);

  // When
  await app.click({ name: 'Previous message' });
  await app.find({ name: 'Go to your message: When does the committee meet?' });

  // Then
  const { focused } = await app.find({ name: 'Prompt' });
  assert.equal(focused, true);
});
