// The card that asks you before Claude acts, in the text box's place, and what each of
// your answers does: allowing a call once, for the session or from now on, or denying it,
// which stops Claude (see app/ui/src/components/claude-input/components/text-box/components/
// permission-prompt/); and letting a project's sessions read another's, which Claude asks you
// for on the same card, and which Settings' Project access tab lists, to revoke it (see
// app/ui/src/components/settings-page/components/project-access-tab/).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';

const TIMEOUT = 300_000;

// The permission prompt, in the text box's place.
const PERMISSION_PROMPT = { selector: '[aria-label="Permission prompt"]:not(aside *)' };

// A menu that something in the chat has open.
const MENU = { selector: '[role="menu"]' };

// The permission mode picker in the text box's row of tools.
const MODE_PICKER = { selector: 'button', pattern: /^Permission mode: / };

// The centre panel, with the page or chat in it and any banner over it.
const MAIN = { selector: 'main' };

// Settings' Project access tab.
const PROJECT_ACCESS_TAB = { selector: 'section', name: 'Project access' };

// Deny and Allow once, with the chevron of more ways to allow, on the permission prompt.
const PROMPT_BUTTONS = { selector: 'div:has(> button + div > button)', within: PERMISSION_PROMPT };

// The row at the end of the conversation while Claude works, which never holds still: its
// dots beat, a band of light sweeps its words, and its timer counts.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// How long Claude worked, once it has, which takes in how long the test took to answer.
const WORKED_TIME = { pattern: /^\d+s$/, within: { pattern: /^Worked for \d+s$/ } };

// What notes.txt holds, in the folder Claude works in.
const NOTES = `Garden committee, 28 November

The harvest supper fed forty. Keep the long tables for next year.
The tool shed goes up in March, beside the rain barrels.
The beds share one compost heap from April.

Problems so far:

slugs in the lettuce,
arguments over the long hose on weekends, and
one bed left untended since June.

The next meeting is on 5 December.
`;

// The edit Claude asks to make to it, and what claude reports of it once made.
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
  const folders = AppFolders.make(t);
  folders.write(['start', 'notes.txt'], NOTES);
  const app = await folders.startApp({ claude: [turn] });
  await app.send('Note that every bed is tended');
  await app.find({ name: 'Allow once' });
  return app;
}

// Claude's request to read the sessions in Orchard, as claude sends one for a tool that only you
// may answer for (see RequestAccessTool in app/ui/src/lib/app-mcp-server/), and a turn in which
// Claude makes it and, allowed, goes on, long enough for a test to leave the session meanwhile.
const ACCESS = { project: 'Orchard', reason: 'To see how you had the trees watered there, as these beds are on the same tap.' };
const ASK_ACCESS = { tool_name: 'mcp__floqix__request_access', display_name: 'floqix - Request access to a project (MCP)', input: ACCESS, requires_user_interaction: true, tool_use_id: 'access-1' };
const READING_ORCHARD = new Turn()
  .call('access-1', 'mcp__floqix__request_access', ACCESS)
  .ask('ask-1', ASK_ACCESS)
  .result('access-1', 'The user let the sessions in Garden read those in Orchard.')
  .wait(4_000)
  .reply('The trees are watered on Tuesdays and Fridays, so I put the beds on the other days.').lines;

// The question on the card then.
const ACCESS_QUESTION = /^Do you want to let the sessions in Garden read/;

// An app with a session in each of those projects, the one in Garden open, whose Claude asks
// for that.
async function twoProjects(t: TestContext) {
  const folders = AppFolders.make(t);
  folders.sessions({
    tabs: [
      { id: 1, title: 'Session 1', projectId: 1 },
      { id: 2, title: 'Water the trees', projectId: 2 },
    ],
    selectedId: 1,
    nextId: 3,
    projects: [
      { id: 1, name: 'Garden', path: folders.folder('garden'), open: true },
      { id: 2, name: 'Orchard', path: folders.folder('orchard'), open: true },
    ],
    nextProjectId: 3,
  });
  return folders.startApp({ claude: [READING_ORCHARD] });
}

// Has Claude ask, in app, for access to Orchard's sessions.
async function askForAccess(app: App) {
  await app.send('Put the beds on a watering rota');
  await app.find({ pattern: ACCESS_QUESTION });
}

// Allows it, and opens the tab of Settings that lists what you've allowed, while Claude goes on,
// so that its answer comes with the session out of sight, and marks it unread.
async function allowAccess(app: App) {
  await app.click({ selector: 'button', name: 'Allow' });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ name: 'Project access' });
  await app.find({ pattern: /^Sessions in Garden can read/ });
  await app.find({ name: 'Projects, 1 unread' });
}

test('Claude asks before it edits a file, with the change as a diff, in the text box\'s place', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.find({ name: 'Do you want to make this edit to notes.txt?' });

  // Then
  Screenshots.check({ 'permissions-edit': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'status-indicator', name: 'asking', of: [{ selector: '[data-tab-row]', pattern: /^Note that every bed/ }] }] }) });
});

test('Allow once lets the edit go ahead, and Claude goes on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.click({ name: 'Allow once' });
  await app.find({ name: 'I noted that every bed is tended now.' });

  // Then
  Screenshots.check({ 'permissions-allowed': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('Deny says no to the edit, and stops Claude', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  // The button shows its key, Esc, after its name.
  await app.click({ selector: 'button', pattern: /^Deny/ });
  await app.find({ name: 'You stopped Claude' });

  // Then
  Screenshots.check({ 'permissions-denied': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('Escape on the card denies, as Deny does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.press('Escape');
  await app.find({ name: 'You stopped Claude' });

  // Then
  Screenshots.check({ 'permissions-denied': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('the chevron beside Allow once offers to allow the edit for the session or from now on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.click({ name: 'More ways to allow' });
  await app.find({ pattern: /^Always allow Edit\(notes\.txt\) in this project/ });

  // Then
  Screenshots.check({ 'permissions-more': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/permission-prompt', name: 'menu-open', of: [PERMISSION_PROMPT, MENU] }, { component: 'claude-input/components/permission-buttons', name: 'menu-open', of: [PROMPT_BUTTONS, MENU] }] }) });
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
  await app.click({ name: 'More ways to allow' });

  // When
  await app.click({ pattern: /^Allow edits to notes\.txt this session/ });
  await app.find({ name: 'I noted that every bed is tended, and the slugs are gone.' });

  // Then
  Screenshots.check({ 'permissions-session': await app.screenshot({ mask: [WORKED_TIME] }) });
});

test('allowing every edit for the session switches the chat to Accept Edits', { timeout: TIMEOUT }, async (t) => {
  // Given
  // No ask rule holds the edit, and claude offers Accept Edits for the session.
  const ask = { tool_name: 'Edit', input: EDIT, permission_suggestions: [{ type: 'setMode', mode: 'acceptEdits', destination: 'session' }], tool_use_id: 'edit-1' };
  const turn = new Turn().call('edit-1', 'Edit', EDIT).ask('ask-1', ask).result('edit-1', 'The file notes.txt has been updated.', EDITED).reply('I noted that every bed is tended now.').lines;
  const app = await asking(t, turn);
  await app.click({ name: 'More ways to allow' });

  // When
  await app.click({ pattern: /^Allow all edits this session/ });
  await app.find({ name: 'I noted that every bed is tended now.' });

  // Then
  Screenshots.check({ 'permissions-accept-edits': await app.screenshot({ mask: [WORKED_TIME], crops: [{ component: 'claude-input/components/text-box/components/permission-mode-picker', name: 'accept-edits', of: [MODE_PICKER] }] }) });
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
  await app.find({ name: 'Do you want to run this command?' });

  // Then
  Screenshots.check({ 'permissions-command': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/permission-prompt', name: 'command', of: [PERMISSION_PROMPT] }] }) });
});

test("Claude asks before the sessions in its project may read another's, saying which and why", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await twoProjects(t);

  // When
  await askForAccess(app);

  // Then
  Screenshots.check({ 'permissions-access': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/permission-prompt', name: 'another-projects-sessions', of: [PERMISSION_PROMPT] }, { component: 'claude-input/components/permission-buttons', name: 'one-way-to-allow', of: [PROMPT_BUTTONS] }] }) });
});

test("Settings lists what you've let a project's sessions read", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await twoProjects(t);
  await askForAccess(app);

  // When
  await allowAccess(app);

  // Then
  Screenshots.check({ 'settings-project-access': await app.screenshot({ crops: [{ component: 'settings-page', name: 'project-access-tab', of: [MAIN] }, { component: 'settings-page/components/project-access-tab', name: 'one-access', of: [PROJECT_ACCESS_TAB] }] }) });
});

test('Revoke there takes the access away', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await twoProjects(t);
  await askForAccess(app);
  await allowAccess(app);

  // When
  await app.click({ selector: 'button', pattern: /^Revoke/ });
  await app.find({ name: 'No access between projects' });

  // Then
  Screenshots.check({ 'settings-project-access-none': await app.screenshot({ crops: [{ component: 'settings-page/components/project-access-tab', name: 'none', of: [PROJECT_ACCESS_TAB] }] }) });
});
