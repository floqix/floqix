// The menu of slash commands that typing a slash in the text box opens, as the user picks
// and runs one from it, with the mock claude's commands: some of Claude Code's own, /task,
// a skill that comes with Floqix, a skill, a plugin's skill and an MCP server's prompt (see
// app/ui/src/components/claude-input/components/text-box/components/slash-menu/ and the
// text box's notes).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { InstalledClaude } from './lib/installed-claude/installedClaude.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The menu of slash commands over the text box, with its hints.
const SLASH_MENU = { selector: 'div:has(> [role="listbox"][aria-label="Slash commands"])' };

// The text box, with all it holds and its row of tools.
const TEXT_BOX = { selector: 'form:has([aria-label="Prompt"])' };

// The message you sent, in the conversation.
const USER_MESSAGE = { selector: '[data-turn-start]' };

test('a slash in the text box lists the slash commands, with what each takes and does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('Done.').lines] });
  await app.click({ name: 'Prompt' });

  // When
  await app.type('/');
  await app.find({ selector: '[role="option"]', pattern: /^\/calendar:schedule/ });

  // Then
  Screenshots.check({ 'slash-menu': await app.screenshot({ crops: [{ component: '', name: 'slash-command-row-picked', of: [{ selector: '[role="option"][aria-selected="true"]' }] }, { component: '', name: 'slash-command-row-plugin', of: [{ selector: '[role="option"]', pattern: /^\/task / }] }, { component: 'claude-input/components/text-box/components/slash-menu', name: 'all-commands', of: [SLASH_MENU, TEXT_BOX] }] }) });
});

test('typing after the slash narrows the list, and Tab puts the command picked in the text box', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('Done.').lines] });
  await app.click({ name: 'Prompt' });
  await app.type('/co');
  await app.find({ selector: '[role="option"][aria-selected="true"]', pattern: /^\/code-review/ });

  // When
  await app.press('ArrowDown');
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

test('Enter runs /compact without waiting for what it can take after its name', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('The conversation is compacted.').lines] });
  await app.click({ name: 'Prompt' });
  await app.type('/comp');
  await app.find({ selector: '[role="option"][aria-selected="true"]', pattern: /^\/compact/ });

  // When
  await app.press('Enter');
  await app.find({ name: 'The conversation is compacted.' });

  // Then
  assert.deepEqual(await app.texts({ name: '/compact', within: USER_MESSAGE }), ['/compact']);
});

test('Enter sends a message with a slash typed in front of it as it is, not as the first command in the list', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('The new beds are watered.').lines] });
  await app.click({ name: 'Prompt' });
  await app.type('water the new beds');
  // Back to the start of the message.
  for (const _ of 'water the new beds') await app.press('ArrowLeft');
  await app.type('/');

  // When
  await app.press('Enter');
  await app.find({ name: 'The new beds are watered.' });

  // Then
  assert.deepEqual(await app.texts({ name: '/water the new beds', within: USER_MESSAGE }), ['/water the new beds']);
});

test('coming back to the text box reads the slash commands again when claude couldn’t say them', { timeout: TIMEOUT, skip: !InstalledClaude.CAN_INSTALL }, async (t) => {
  // Given
  // A claude that fails as the text box first asks for the commands, and then works.
  const folders = AppFolders.make(t);
  InstalledClaude.installFailing(folders);
  const app = await folders.startApp();
  await app.click({ name: 'Prompt' });
  await app.type('/comp');
  await app.waitUntilGone({ name: 'Loading commands…' });
  InstalledClaude.install(folders, [new Turn().reply('Done.').lines]);

  // When
  // Tab leaves the text box, and a click comes back to it.
  await app.press('Tab');
  await app.click({ name: 'Prompt' });
  await app.find({ selector: '[role="option"]' });
  const [picked] = await app.texts({ selector: '[role="option"][aria-selected="true"]' });

  // Then
  assert.match(picked, /^\/compact/);
});
