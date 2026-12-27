// The menu of slash commands that typing a slash in the text box opens, as the user picks
// and runs one from it, with the mock claude's commands: some of Claude Code's own, /task,
// a skill that comes with Floqix, a skill, a plugin's skill and an MCP server's prompt (see
// app/ui/src/components/claude-input/components/text-box/components/slash-menu/ and the
// text box's notes).
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

test('a slash in the text box lists the slash commands, with what each takes and does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('Done.').lines] });
  await app.click({ name: 'Prompt' });

  // When
  await app.type('/');
  await app.find({ selector: '[role="option"]', pattern: /^\/calendar:schedule/ });

  // Then
  Screenshots.check({ 'slash-menu': await app.screenshot() });
});

test('typing after the slash narrows the list, and Tab puts the command picked in the text box', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('Done.').lines] });
  await app.click({ name: 'Prompt' });
  await app.type('/co');
  await app.find({ selector: '[role="option"][aria-selected="true"]', pattern: /^\/compact/ });

  // When
  await app.press('ArrowDown');
  await app.press('Tab');
  await app.waitUntilGone({ selector: '[role="listbox"]' });

  // Then
  Screenshots.check({ 'slash-menu-completed': await app.screenshot() });
});

test('Enter puts /task in the text box for you to say what to do, and then sends both', { timeout: TIMEOUT }, async (t) => {
  // Given
  const water = new Turn().createTask('task-1', 'request-1', { name: 'Water the new beds' }).reply('I created T-1, Water the new beds.');
  const app = await AppFolders.make(t).startApp({ claude: [water.lines] });
  await app.click({ name: 'Prompt' });
  await app.type('/ta');
  await app.find({ selector: '[role="option"][aria-selected="true"]', pattern: /^\/task/ });

  // When
  await app.press('Enter');
  await app.type('water the new beds');
  await app.press('Enter');
  await app.find({ name: 'I created T-1, Water the new beds.' });

  // Then
  Screenshots.check({ 'slash-menu-task': await app.screenshot() });
});

test('Enter runs the command picked, as a message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('I wrote a CLAUDE.md for the project.').lines] });
  await app.click({ name: 'Prompt' });
  await app.type('/ini');
  await app.find({ selector: '[role="option"][aria-selected="true"]', pattern: /^\/init/ });

  // When
  await app.press('Enter');
  await app.find({ name: 'I wrote a CLAUDE.md for the project.' });

  // Then
  Screenshots.check({ 'slash-menu-ran': await app.screenshot() });
});
