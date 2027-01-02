// A command Claude leaves running in the background: the line under its step with the
// last line it printed, then how it ended, the commands pill under the text box, and the
// Background commands dialog it opens, with each command's card; one that runs on after an
// error has ended Claude's turn, which marks the session failed at once, until it ends and
// Claude goes on by itself; and one cut off as claude ends or the app closes, which marks
// the session failed too (see app/ui/src/components/claude-input/ and its components'
// notes).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The dialog that's open, the first of them when one is over another.
const DIALOG = { selector: '[role="dialog"]' };

// The dialog on top, such as a card over the dialog that opened it.
const TOP_DIALOG = { selector: '[role="dialog"]', nth: -1 };

// The step that starts the dev server, in the conversation: the session's row in the sidebar has
// its words too, as the session is named after the message sent.
const STEP = { selector: 'button', pattern: /^Start the dev server/, within: { selector: '[role="log"][aria-label="Conversation"]' } };

// The commands pill under the text box, which counts the commands running, and the line under a
// command's step once it has exited with code 1.
const COMMANDS_PILL = { selector: 'button', pattern: /^\d+ commands? · / };
const EXITED_1 = { selector: 'button', pattern: /^Exited 1 after/ };

// What the dev server has printed, which the app reads through claude as it runs.
const OUTPUT = { b1: '> garden@1.0.0 dev\n> vite\n\n  VITE v7.1.4  ready in 812 ms\n\n  ➜  Local:   http://localhost:5173/\n' };

// A turn in which Claude has started the dev server in the background, and has still to end.
function devServerStarted() {
  return new Turn()
    .call('bash-1', 'Bash', { command: 'npm run dev', description: 'Start the dev server', run_in_background: true })
    .system('task_started', { task_id: 'b1', tool_use_id: 'bash-1', description: 'Start the dev server', task_type: 'local_bash', is_backgrounded: true })
    .result('bash-1', 'Command running in background with ID: b1. Output is being written to: /tmp/claude/tasks/b1.output', { details: { backgroundTaskId: 'b1' } });
}

// That turn, with Claude answering, after which the server runs on, unless what a test adds
// to the turn ends it.
function devServer() {
  return devServerStarted().reply('The dev server is starting in the background.');
}

// That turn, with the server exiting 5.5 seconds after it started, as claude tells Claude.
function devServerExiting() {
  return devServer().wait(5_000).system('task_notification', { task_id: 'b1', status: 'completed', summary: 'Background command "Start the dev server" completed (exit code 0)' }).lines;
}

// What the dev server prints when another program has its port, and that turn, with the server
// exiting with code 1 because of it, half a second after it started.
const PORT_IN_USE = { b1: '> garden@1.0.0 dev\n> vite --strictPort\n\nError: Port 5173 is already in use\n' };
function devServerFailing() {
  return devServer().system('task_notification', { task_id: 'b1', status: 'failed', summary: 'Background command "Start the dev server" failed with exit code 1' }).lines;
}

// The turn in which Claude starts the server, ending in an error rather than an answer, as
// when the API can't be reached, after which the server runs on too.
function devServerThenError() {
  return devServerStarted().error('API Error: Unable to connect to API (ENOTFOUND)');
}

// That turn, with the server exiting five seconds later, for which claude starts a turn by
// itself, in which Claude answers.
function devServerThenErrorThenAnswer() {
  return devServerThenError()
    .wait(5_000)
    .system('task_notification', { task_id: 'b1', status: 'failed', summary: 'Background command "Start the dev server" failed with exit code 1' })
    .reply('The dev server stopped, as port 5173 is already in use.');
}

// What changes each second while the command runs: how long it has run, as its card says
// it, on a line of its own. The card is the last dialog on the page, over the Background
// commands dialog, whose own such line it hides.
const RUN_TIME = { pattern: /^Running · (\d+m )?\d+s$/, within: { selector: '[role="dialog"]', nth: -1 } };

// An app in which Claude has started the dev server, which still runs and has printed
// that it's ready, as the line under its step says.
async function running(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [devServer().lines], outputs: OUTPUT });
  await app.send('Start the dev server');
  await app.find({ pattern: /Local:\s+http:\/\/localhost:5173\// });
  return app;
}

test('a command running in the background shows the last line it printed, and the commands pill counts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [devServer().lines], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  await app.find({ pattern: /Local:\s+http:\/\/localhost:5173\// });

  // Then
  Screenshots.check({ 'commands-running': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps', name: 'background-command-step-running', of: [STEP, { selector: 'button', pattern: /^Running in the background/ }] }, { component: 'claude-input', name: 'command-indicator-running', of: [{ selector: 'button', pattern: /^Running in the background/ }] }, { component: 'claude-input/components/text-box', name: 'commands-pill-running', of: [{ selector: 'button', pattern: /^1 command · / }] }] }) });
});

test('the commands pill opens a dialog that lists the commands Claude ran in the background', { timeout: TIMEOUT }, async (t) => {
  // Given
  // One that has ended, as how long a running one has run, counting up, moves its row's
  // end each second.
  const app = await AppFolders.make(t).startApp({ claude: [devServerExiting()], outputs: OUTPUT });
  await app.send('Start the dev server');
  await app.find({ pattern: /^Exited 0 after \d+s/ });

  // When
  await app.click({ pattern: /^0 commands · / });
  await app.find({ name: 'Background commands' });

  // Then
  Screenshots.check({ 'commands-dialog': await app.screenshot({ crops: [{ component: 'claude-input/components/commands-dialog', name: 'one-exited', of: [DIALOG] }] }) });
});

test('while a command runs, the dialog counts up how long, and shows the last line it printed', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await running(t);

  // When
  await app.click(COMMANDS_PILL);
  await app.find(RUN_TIME);
  // With two digits, which it keeps however long the screenshot takes, as in the reference
  // screenshot: a mask hides the time, but not how wide it is, which moves the end of the
  // command's name.
  await app.pauseClock();
  await app.advanceClock(10_000);
  await app.find({ ...RUN_TIME, pattern: /^Running · \d\ds$/ });

  // Then
  Screenshots.check({ 'commands-dialog-running': await app.screenshot({ mask: [RUN_TIME], crops: [{ component: 'claude-input/components/commands-dialog', name: 'one-running', of: [DIALOG] }] }) });
});

test("a command's row opens its card, with what it has printed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await running(t);
  await app.click({ pattern: /^1 command · / });

  // When
  await app.click({ name: 'Start the dev server', within: { selector: '[role="dialog"]' } });
  await app.find({ name: 'Copy command' });

  // Then
  Screenshots.check({ 'commands-card': await app.screenshot({ mask: [RUN_TIME], crops: [{ component: 'claude-input/components/command-card', name: 'running', of: [TOP_DIALOG] }, { component: 'claude-input/components/command-card', name: 'output-tail', of: [{ selector: '[role="dialog"] pre', name: 'npm run dev' }, { selector: '[role="dialog"] pre', pattern: /garden@1\.0\.0 dev/ }] }] }) });
});

test('a command that has ended says how, and after how long', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [devServerExiting()], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  await app.find({ pattern: /^Exited 0 after \d+s|^Done after \d+s|after \d+s$/ });

  // Then
  Screenshots.check({ 'commands-ended': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps', name: 'background-command-step-exited', of: [STEP, { selector: 'button', pattern: /^Exited 0 after/ }] }, { component: 'claude-input', name: 'command-indicator-done', of: [{ selector: 'button', pattern: /^Exited 0 after/ }] }, { component: 'claude-input/components/text-box', name: 'commands-pill-none-running', of: [{ selector: 'button', pattern: /^0 commands · / }] }] }) });
});

test('a command that failed in the background is red under its step, in the commands pill and in the dialog, and its card says what it printed', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [devServerFailing()], outputs: PORT_IN_USE });
  await app.send('Start the dev server');

  // When
  await app.find(EXITED_1);
  const step = await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps', name: 'background-command-step-failed', of: [STEP, EXITED_1] }, { component: 'claude-input', name: 'command-indicator-failed', of: [EXITED_1] }, { component: 'claude-input/components/text-box', name: 'commands-pill-failed', of: [COMMANDS_PILL] }] });
  await app.click(COMMANDS_PILL);
  await app.find({ name: 'Background commands' });
  const dialog = await app.screenshot({ crops: [{ component: 'claude-input/components/commands-dialog', name: 'one-failed', of: [DIALOG] }] });
  await app.click({ name: 'Start the dev server', within: DIALOG });
  await app.find({ selector: 'pre', pattern: /already in use/ });
  const card = await app.screenshot({ crops: [{ component: 'claude-input/components/command-card', name: 'failed', of: [TOP_DIALOG] }] });

  // Then
  Screenshots.check({ 'commands-failed': step, 'commands-failed-dialog': dialog, 'commands-failed-card': card });
});

test('a turn that ends in an error marks the session failed at once, while its command runs on in the background', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [devServerThenError().lines], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  await app.find({ name: 'Claude ran into a problem' });
  await app.find({ pattern: /Local:\s+http:\/\/localhost:5173\// });

  // Then
  Screenshots.check({ 'commands-running-after-an-error': await app.screenshot() });
});

test('a notification says at once that Claude ran into a problem, while a command of its own runs on in the background', { timeout: TIMEOUT }, async (t) => {
  // Given
  // An app run hidden, as the tests run it, never has the focus, and says what it would
  // show rather than show it.
  const app = await AppFolders.make(t).startApp({ claude: [devServerThenError().lines], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  const line = await app.waitForPrinted(/Hidden, so not showing the notification/);

  // Then
  assert.match(line, /"Start the dev server needs your input: Claude ran into a problem\."$/);
});

test('once the command has ended, Claude goes on by itself after an error, and a notification says when it is done', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [devServerThenErrorThenAnswer().lines], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  await app.waitForPrinted(/Claude ran into a problem/);
  const line = await app.waitForPrinted(/Claude is waiting on you/);

  // Then
  assert.match(line, /"Start the dev server needs your input: Claude is waiting on you to continue\."$/);
});

test('claude ending while a command runs in the background says the command stopped with it, and marks the session failed', { timeout: TIMEOUT }, async (t) => {
  // Given
  // claude exits five seconds after Claude's answer, once the app has read what the
  // server printed, for the line under its step.
  const app = await AppFolders.make(t).startApp({ claude: [devServer().wait(5_000).exit(1).lines], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  await app.find({ pattern: /Claude still had work running in the background, which stopped with it\.$/ });

  // Then
  Screenshots.check({ 'commands-cut-off': await app.screenshot() });
});

test('a chat the app closed on while a command ran in the background reopens saying Claude had not finished', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const first = await folders.startApp({ claude: [devServer().lines], outputs: OUTPUT });
  await first.send('Start the dev server');
  await first.find({ pattern: /Local:\s+http:\/\/localhost:5173\// });
  await first.close();

  // When
  const again = await folders.startApp();
  await again.find({ pattern: /The app was closed before Claude had finished\.$/ });

  // Then
  Screenshots.check({ 'commands-app-closed': await again.screenshot() });
});
