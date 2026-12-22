// A command Claude leaves running in the background: the line under its step with the
// last line it printed, then how it ended, the commands pill under the text box, and the
// popup of the chat's commands it opens, with each command's card (see
// ui/src/components/claude-input/ and its components' notes).
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// What the dev server has printed, which the app reads through claude as it runs.
const OUTPUT = { b1: '> garden@1.0.0 dev\n> vite\n\n  VITE v7.1.4  ready in 812 ms\n\n  ➜  Local:   http://localhost:5173/\n' };

// A turn in which Claude starts the dev server in the background and answers, after
// which the server runs on, or, when ending asks, exits 5.5 seconds after it started.
function devServer(ending: boolean) {
  const turn = new Turn()
    .call('bash-1', 'Bash', { command: 'npm run dev', description: 'Start the dev server', run_in_background: true })
    .system('task_started', { task_id: 'b1', tool_use_id: 'bash-1', description: 'Start the dev server', task_type: 'local_bash', is_backgrounded: true })
    .result('bash-1', 'Command running in background with ID: b1. Output is being written to: /tmp/claude/tasks/b1.output', { details: { backgroundTaskId: 'b1' } })
    .reply('The dev server is starting in the background.');
  if (ending) turn.wait(5_000).system('task_notification', { task_id: 'b1', status: 'completed', summary: 'Background command "Start the dev server" completed (exit code 0)' });
  return turn.lines;
}

// What changes each second while the command runs: how long it has run, as its card says
// it, on a line of its own. The card is the last popup on the page, over the popup of
// commands, whose own such line it hides.
const RUN_TIME = { name: /^Running · (\d+m )?\d+s$/, within: { selector: '[role="dialog"]', nth: -1 } };

// An app in which Claude has started the dev server, which still runs and has printed
// that it's ready, as the line under its step says.
async function running(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [devServer(false)], outputs: OUTPUT });
  await app.send('Start the dev server');
  await app.find(/Local:\s+http:\/\/localhost:5173\//);
  return app;
}

test('a command running in the background shows the last line it printed, and the commands pill counts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [devServer(false)], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  await app.find(/Local:\s+http:\/\/localhost:5173\//);

  // Then
  Screenshots.check({ 'commands-running': await app.screenshot() });
});

test('the commands pill opens the popup of the commands Claude ran in the background', { timeout: TIMEOUT }, async (t) => {
  // Given
  // One that has ended, as how long a running one has run, counting up, moves its row's
  // end each second.
  const app = await AppFolders.make(t).startApp({ claude: [devServer(true)], outputs: OUTPUT });
  await app.send('Start the dev server');
  await app.find(/^Exited 0 after \d+s/);

  // When
  await app.click({ name: /^0 commands · / });
  await app.find('Background commands');

  // Then
  Screenshots.check({ 'commands-popup': await app.screenshot() });
});

test("a command's row opens its card, with what it has printed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await running(t);
  await app.click({ name: /^1 command · / });

  // When
  await app.click({ name: 'Start the dev server', within: { selector: '[role="dialog"]' } });
  await app.find('Copy command');

  // Then
  Screenshots.check({ 'commands-card': await app.screenshot({ mask: [RUN_TIME] }) });
});

test('a command that has ended says how, and after how long', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [devServer(true)], outputs: OUTPUT });

  // When
  await app.send('Start the dev server');
  await app.find(/^Exited 0 after \d+s|^Done after \d+s|after \d+s$/);

  // Then
  Screenshots.check({ 'commands-ended': await app.screenshot() });
});
