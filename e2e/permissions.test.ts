// The card that asks you before Claude acts, in the text box's place, and what each of
// your answers does: allowing a call once, for the session or from now on, or denying it,
// which stops Claude (see ui/src/components/claude-input/components/text-box/components/
// permission-prompt/).
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';

const TIMEOUT = 300_000;

// The row at the end of the conversation while Claude works, which never holds still: its
// dots beat, a band of light sweeps its words, and its timer counts.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// How long Claude worked, once it has, which takes in how long the test took to answer.
const WORKED_TIME = { name: /^\d+s$/, within: { name: /^Worked for \d+s$/ } };

// The edit Claude asks to make, and what claude reports of it once made.
const EDIT = { file_path: 'notes.txt', old_string: 'one bed left untended since June.', new_string: 'every bed tended since the rota began.' };
const EDITED = {
  details: {
    filePath: 'notes.txt',
    structuredPatch: [{ oldStart: 11, oldLines: 1, newStart: 11, newLines: 1, lines: ['-one bed left untended since June.', '+every bed tended since the rota began.'] }],
  },
};

// claude's request to make that edit, as an ask rule in the project's settings holds it,
// offering to allow edits to the file from now on in this project.
const ASK_EDIT = {
  tool_name: 'Edit',
  input: EDIT,
  description: 'notes.txt',
  decision_reason_type: 'rule',
  decision_reason_rule_source: 'projectSettings',
  permission_suggestions: [{ type: 'addRules', rules: [{ toolName: 'Edit', ruleContent: 'notes.txt' }], behavior: 'allow', destination: 'localSettings' }],
  tool_use_id: 'edit-1',
};

// A turn in which Claude asks to edit notes.txt, then, allowed, edits it and says so.
const EDITING = new Turn().call('edit-1', 'Edit', EDIT).ask('ask-1', ASK_EDIT).result('edit-1', 'The file notes.txt has been updated.', EDITED).reply('I noted that every bed is tended now.').lines;

// An app whose Claude, for the message sent, waits on the card for an answer to its
// request in turn.
async function asking(t: TestContext, turn: TurnLine[] = EDITING) {
  const app = await AppFolders.make(t).startApp({ claude: [turn] });
  await app.send('Note that every bed is tended');
  await app.find('Allow once');
  return app;
}

test('Claude asks before it edits a file, with the change as a diff, in the text box\'s place', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [EDITING] });

  // When
  await app.send('Note that every bed is tended');
  await app.find('Do you want to make this edit to notes.txt?');

  // Then
  Screenshots.check({ 'permissions-edit': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('Allow once lets the edit go ahead, and Claude goes on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.click('Allow once');
  await app.find('I noted that every bed is tended now.');

  // Then
  Screenshots.check({ 'permissions-allowed': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('Deny says no to the edit, and stops Claude', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  // The button shows its key, Esc, after its name.
  await app.click({ selector: 'button', name: /^Deny/ });
  await app.find('The agent was interrupted by you');

  // Then
  Screenshots.check({ 'permissions-denied': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('Escape on the card denies, as Deny does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.press('Escape');
  await app.find('The agent was interrupted by you');

  // Then
  Screenshots.check({ 'permissions-denied': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('the chevron beside Allow once offers to allow the edit for the session or from now on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.click('More ways to allow');
  await app.find(/^Always allow Edit\(notes\.txt\) in this project/);

  // Then
  Screenshots.check({ 'permissions-more': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('edits to a file allowed for the session go ahead without asking again', { timeout: TIMEOUT }, async (t) => {
  // Given
  // Claude edits notes.txt twice, asking each time.
  const again = { ...ASK_EDIT, input: { ...EDIT, old_string: 'slugs in the lettuce', new_string: 'slugs, now gone, in the lettuce' }, tool_use_id: 'edit-2' };
  const twice = new Turn()
    .call('edit-1', 'Edit', EDIT)
    .ask('ask-1', ASK_EDIT)
    .result('edit-1', 'The file notes.txt has been updated.', EDITED)
    .call('edit-2', 'Edit', again.input)
    .ask('ask-2', again)
    .result('edit-2', 'The file notes.txt has been updated.')
    .reply('I noted that every bed is tended, and the slugs are gone.').lines;
  const app = await asking(t, twice);
  await app.click('More ways to allow');

  // When
  await app.click(/^Allow edits to notes\.txt this session/);
  await app.find('I noted that every bed is tended, and the slugs are gone.');

  // Then
  Screenshots.check({ 'permissions-session': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('allowing every edit for the session switches the chat to Accept Edits', { timeout: TIMEOUT }, async (t) => {
  // Given
  // No ask rule holds the edit, and claude offers Accept Edits for the session.
  const ask = { tool_name: 'Edit', input: EDIT, permission_suggestions: [{ type: 'setMode', mode: 'acceptEdits', destination: 'session' }], tool_use_id: 'edit-1' };
  const turn = new Turn().call('edit-1', 'Edit', EDIT).ask('ask-1', ask).result('edit-1', 'The file notes.txt has been updated.', EDITED).reply('I noted that every bed is tended now.').lines;
  const app = await asking(t, turn);
  await app.click('More ways to allow');

  // When
  await app.click(/^Allow all edits this session/);
  await app.find('I noted that every bed is tended now.');

  // Then
  Screenshots.check({ 'permissions-accept-edits': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('Claude asks before it runs a command, showing the command', { timeout: TIMEOUT }, async (t) => {
  // Given
  const command = { command: 'npm run build -- --minify', description: 'Build the site' };
  const ask = {
    tool_name: 'Bash',
    input: command,
    permission_suggestions: [{ type: 'addRules', rules: [{ toolName: 'Bash', ruleContent: 'npm run build:*' }], behavior: 'allow', destination: 'localSettings' }],
    tool_use_id: 'bash-1',
  };
  const turn = new Turn().call('bash-1', 'Bash', command).ask('ask-1', ask).result('bash-1', 'Built in 2.1s.').reply('The site is built.').lines;
  const app = await AppFolders.make(t).startApp({ claude: [turn] });

  // When
  await app.send('Build the site');
  await app.find('Do you want to run this command?');

  // Then
  Screenshots.check({ 'permissions-command': await app.screenshot({ mask: [THINKING_ROW] }) });
});
