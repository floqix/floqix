// What a filled button looks like while you press it, in each colour, and when it shows
// that: for long enough to see, on a quick click and on Enter too, and not once you've slid
// off it (see "Colours" in app/ui/src/styles/CLAUDE.md, and ButtonPresses in
// app/ui/src/services/button-presses/).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The send button, near-black once there's something to send.
const SEND_BUTTON = { selector: 'button', name: 'Send message' };

// The buttons at the foot of New project, and of the dialog that asks before it deletes a
// session: the grey Cancel, the near-black Create project and the red Delete.
const CANCEL = { selector: '[role="dialog"] button', name: 'Cancel' };
const CREATE_PROJECT = { selector: '[role="dialog"] button', name: 'Create project' };
const DELETE = { selector: '[role="dialog"] button', name: 'Delete' };

// Allow once, in blue, and all of the permission prompt's buttons, with the chevron of more
// ways to allow beside it.
const ALLOW_ONCE = { selector: 'button', name: 'Allow once' };
const PROMPT_BUTTONS = { selector: 'div:has(> button + div > button)', within: { selector: '[aria-label="Permission prompt"]' } };

// Where a test holds a button down: on it, or off it, above the dialog's buttons.
const ON_IT = { x: 0, y: 0 };
const OFF_IT = { x: 0, y: -60 };

// The row at the end of the conversation while Claude works, which never holds still.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// Claude's request to run a command, which can be allowed from now on too, and a turn in
// which it makes it.
const COMMAND = { command: 'npm test', description: 'Run the tests' };
const ASK_COMMAND = {
  tool_name: 'Bash',
  input: COMMAND,
  description: 'Run the tests',
  decision_reason_type: 'other',
  permission_suggestions: [{ type: 'addRules', rules: [{ toolName: 'Bash', ruleContent: 'npm test' }], behavior: 'allow', destination: 'localSettings' }],
  tool_use_id: 'test-1',
};
const TESTING = new Turn().call('test-1', 'Bash', COMMAND).ask('ask-1', ASK_COMMAND).result('test-1', 'All tests passed.').reply('The tests pass.').lines;

// Has the page note each press that a button shows from now on: the button's words, and
// once it's over, for how long it showed, in ms.
const NOTE_PRESSES = `(() => {
  window.e2ePresses = [];
  new MutationObserver((changes) => {
    for (const { target } of changes) {
      if (target.hasAttribute('data-pressed')) window.e2ePresses.push({ button: target.textContent, from: performance.now() });
      else window.e2ePresses.at(-1).ms = performance.now() - window.e2ePresses.at(-1).from;
    }
  }).observe(document, { subtree: true, attributeFilter: ['data-pressed'] });
  return true;
})()`;

// What it noted, once the last press is over: each button, and whether its press showed for
// long enough to see, which takes a tenth of a second.
const NOTED_PRESSES = `window.e2ePresses.at(-1)?.ms && window.e2ePresses.map(({ button, ms }) => button + ', ' + (ms >= 100 ? 'long enough to see' : 'for ' + ms + ' ms'))`;

// An app with New project open on a local project's name and folder, both empty, the cursor
// in the name.
async function newProject(t: TestContext) {
  const app = await AppFolders.make(t).startApp();
  await app.click({ name: 'New project' });
  await app.click({ name: 'Local machine' });
  await app.waitForFocus({ selector: '[role="dialog"] input', name: 'My project' });
  return app;
}

// An app whose Claude waits for you to allow a command.
async function asking(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [TESTING] });
  await app.send('Run the tests');
  await app.find(ALLOW_ONCE);
  return app;
}

// Waits until the last press that app's page noted is over, and says each.
async function notedPresses(app: App) {
  return app.until('a press to be over', NOTED_PRESSES);
}

test('the send button gets lighter while you press it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ name: 'Prompt' });
  await app.type('Water the beds');

  // When
  await app.startDrag(SEND_BUTTON, ON_IT);

  // Then
  Screenshots.check({ 'button-presses-send': await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/text-box', name: 'send-button-pressed', of: [SEND_BUTTON] }] }) });
});

test("a dialog's near-black button gets lighter while you press it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await newProject(t);

  // When
  await app.startDrag(CREATE_PROJECT, ON_IT);

  // Then
  Screenshots.check({ 'button-presses-near-black': await app.screenshot({ pointing: true, crops: [{ component: 'common/dialog', name: 'near-black-button-pressed', of: [CANCEL, CREATE_PROJECT] }] }) });
});

test("a dialog's grey button gets darker while you press it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await newProject(t);

  // When
  await app.startDrag(CANCEL, ON_IT);

  // Then
  Screenshots.check({ 'button-presses-grey': await app.screenshot({ pointing: true, crops: [{ component: 'common/dialog', name: 'grey-button-pressed', of: [CANCEL, CREATE_PROJECT] }] }) });
});

test("a dialog's red button gets darker while you press it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.hover({ selector: '[data-tab-row]', pattern: /^Session 1/ });
  await app.click({ name: 'Delete session' });

  // When
  await app.startDrag(DELETE, ON_IT);

  // Then
  Screenshots.check({ 'button-presses-red': await app.screenshot({ pointing: true, crops: [{ component: 'common/dialog', name: 'red-button-pressed', of: [CANCEL, DELETE] }] }) });
});

test('Allow once gets darker while you press it, but not the line beside it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.startDrag(ALLOW_ONCE, ON_IT);

  // Then
  Screenshots.check({ 'button-presses-allow': await app.screenshot({ pointing: true, mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/permission-buttons', name: 'allow-once-pressed', of: [PROMPT_BUTTONS] }] }) });
});

test('a quick click shows its press for long enough to see', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await newProject(t);
  await app.until('the page to note its presses', NOTE_PRESSES);

  // When
  // Without a name, Create project only asks for one, so the button stays.
  await app.click(CREATE_PROJECT);
  const presses = await notedPresses(app);

  // Then
  assert.deepEqual(presses, ['Create project, long enough to see']);
});

test("Enter in a dialog's field shows the press of the button it clicks", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await newProject(t);
  await app.until('the page to note its presses', NOTE_PRESSES);

  // When
  await app.press('Enter');
  const presses = await notedPresses(app);

  // Then
  assert.deepEqual(presses, ['Create project, long enough to see']);
});

test("a button you hold down stops showing its press once you've slid off it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await newProject(t);
  await app.until('the page to note its presses', NOTE_PRESSES);

  // When
  await app.startDrag(CREATE_PROJECT, OFF_IT);
  const presses = await notedPresses(app);

  // Then
  assert.deepEqual(presses, ['Create project, long enough to see']);
});

test('Enter on Allow once, which allows nothing, shows no press', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);
  await app.press('Tab');
  await app.press('Tab');
  await app.waitForFocus(ALLOW_ONCE);
  await app.until('the page to note its presses', NOTE_PRESSES);

  // When
  await app.press('Enter');

  // Then
  assert.deepEqual(await app.until('what the page noted', 'window.e2ePresses'), []);
});
