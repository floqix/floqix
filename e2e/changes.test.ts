// What Claude asks to change in a file, as the chat shows it before you answer: on the
// permission prompt, only the lines that would change, as the app compares them with the file
// as it is, and all of the change in the side panel's Changes tab, which Open diff opens
// beside the chat, or in its place in a window too narrow for both (see app/ui/src/components/
// claude-input/components/chat-side-panel/components/change-view/). What each of your answers
// does is in permissions.test.ts.
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';
import type { FilesByPath } from './lib/interfaces/FilesByPath.ts';

const TIMEOUT = 300_000;

// The chat: its conversation, its text box and its side panel.
const CHAT = { selector: '[data-chat]' };

// The permission prompt, in the text box's place.
const PERMISSION_PROMPT = { selector: '[aria-label="Permission prompt"]:not(aside *)' };

// The question at the foot of the side panel's Changes tab, where it covers the prompt.
const PANEL_PROMPT = { selector: 'aside footer[aria-label="Permission prompt"]' };

// The conversation, above the text box.
const CONVERSATION = { selector: '[role="log"][aria-label="Conversation"]' };

// The side panel's tabs, the icons beside its button.
const PANEL_TABS = { selector: '[aria-label="Side panel tabs"]' };

// What came of the change, beside the Changes tab's title.
const ANSWER_NOTE = { selector: 'aside[aria-label="Side panel"] h2 + span' };

// How many lines a change adds and deletes, after the permission prompt's question.
const LINE_COUNTS = { selector: 'span:has(> .sr-only)', within: PERMISSION_PROMPT };

// What a change would do to its file, on the permission prompt, with its notes.
const PROMPT_DIFF = { selector: 'div:has(> [role="group"][aria-label^="Change to "]), div:has(> [role="group"][aria-label^="Claude"])', within: PERMISSION_PROMPT };

// Deny and Allow once, with the chevron of more ways to allow, on the permission prompt.
const PROMPT_BUTTONS = { selector: 'div:has(> button + div > button)', within: PERMISSION_PROMPT };

// Deny and Allow once at the foot of the Changes tab.
const PANEL_BUTTONS = { selector: 'div:has(> button + div > button)', within: PANEL_PROMPT };

// The diff under a file Claude changed, in the conversation.
const DIFF = { selector: 'div.overflow-hidden.rounded-lg:has(> .font-mono)', within: CONVERSATION };

// The width of a window with room for the side panel beside the chat, which the app's
// default one, 800 wide, hasn't.
const BESIDE = 1100;

// The row at the end of the conversation while Claude works, which never holds still: its
// dots beat, a band of light sweeps its words, and its timer counts.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// The side panel, for what the permission prompt in the chat has too.
const SIDE_PANEL = { selector: 'aside[aria-label="Side panel"]' };

// What a change would do to its file, all of it, in the side panel's Changes tab, with its notes.
const PANEL_DIFF = { selector: 'div:has(> [role="group"][aria-label^="Change to "]), div:has(> [role="group"][aria-label^="Claude"])', within: SIDE_PANEL };

// The row of the session Claude works in, which its first message names.
const SESSION_ROW = { selector: '[data-tab-row]', pattern: /^Water the beds/ };

// rota.md, line by line, with what Claude changes in it marked as a diff marks it: a word in a
// long line, two lines that become one, and at its end, far from the rest, a line added.
const ROTA = [
  ' # Watering rota',
  ' ',
  '-The beds are watered on four days a week from May to September, each by whoever has it below, before eight in the morning or after six in the evening.',
  '+The beds are watered on three days a week from May to September, each by whoever has it below, before eight in the morning or after six in the evening.',
  ' ',
  ' ## Days',
  ' ',
  ' - Monday: beds 1 to 8',
  ' - Wednesday: beds 9 to 16',
  '-- Friday: beds 17 to 24',
  '-- Sunday: the herb bed and the pots by the gate',
  '+- Friday: beds 17 to 24, the herb bed and the pots by the gate',
  ' ',
  ' ## Before you start',
  ' ',
  ' 1. Check the rain barrels, as the water from the tap is metered.',
  ' 2. Take the long hose from the shed.',
  ' 3. Sign it out in the book by the door.',
  ' ',
  ' ## Swaps',
  ' ',
  ' Find someone for your day yourself, and write it here:',
  ' ',
  '+- 14 June: Priya waters for Sam',
];

// The text of rota.md without the lines that start with mark: as it is, without what Claude
// adds, or as Claude writes it, without what Claude deletes.
function rotaWithout(mark: string) {
  return ROTA.filter((line) => !line.startsWith(mark))
    .map((line) => `${line.slice(1)}\n`)
    .join('');
}

// Claude writing all of rota.md again, claude's request to, as an ask rule in the project's
// settings holds it, offering to allow every edit for the session, and what claude reports of
// it once it's written.
const WRITE = { file_path: 'rota.md', content: rotaWithout('-') };
const ASK_WRITE = {
  tool_name: 'Write',
  input: WRITE,
  description: 'rota.md',
  decision_reason_type: 'rule',
  decision_reason_rule_source: 'projectSettings',
  permission_suggestions: [{ type: 'setMode', mode: 'acceptEdits', destination: 'session' }],
  tool_use_id: 'write-1',
};
const WRITTEN = {
  details: {
    type: 'update',
    filePath: 'rota.md',
    structuredPatch: [
      { oldStart: 1, oldLines: 13, newStart: 1, newLines: 12, lines: ROTA.slice(0, 15) },
      { oldStart: 19, oldLines: 3, newStart: 18, newLines: 4, lines: ROTA.slice(-4) },
    ],
  },
};
const REPLY = 'The beds are watered on three days a week now, and the rota says so.';

// rota.md as it is once a program has saved something else than text in it, which the app can't
// compare what Claude writes with.
const NOT_TEXT = { 'rota.md': 'PK\u0003\u0004\u0014\0' };

// A turn in which Claude asks to write that, then, allowed, writes it and says so.
const WRITING = new Turn().call('write-1', 'Write', WRITE).ask('ask-1', ASK_WRITE).result('write-1', 'The file rota.md has been updated.', WRITTEN).reply(REPLY).lines;

// Another change that Claude asks for beside it, to notes.txt, and a command.
const EDIT = { file_path: 'notes.txt', old_string: 'The herb bed is watered on Sundays.', new_string: 'The herb bed is watered on Fridays.' };
const ASK_EDIT = { tool_name: 'Edit', input: EDIT, description: 'notes.txt', tool_use_id: 'edit-1' };
const COMMAND = { command: 'npm run print-rota', description: 'Print the rota for the shed' };
const ASK_COMMAND = { tool_name: 'Bash', input: COMMAND, tool_use_id: 'bash-1' };

// What a test can set of an app that asks you about a change: the size of its window (width and
// height), what Claude does for the message sent (turn), other files in its folder (files), and how
// many frames a second it draws (see AppOptions).
type AskingOptions = { width?: number; height?: number; turn?: TurnLine[]; files?: FilesByPath; framesPerSecond?: number };

// An app started in a folder with rota.md and notes.txt, whose Claude, for the message sent, waits
// for your answer to what it asks.
async function asking(t: TestContext, { width = 800, height = 600, turn = WRITING, files = {}, framesPerSecond }: AskingOptions = {}) {
  const folders = AppFolders.make(t);
  const all = { 'rota.md': rotaWithout('+'), 'notes.txt': 'The rain barrels are full.\nThe herb bed is watered on Sundays.\n', ...files };
  for (const [file, text] of Object.entries(all)) folders.write(['start', ...file.split('/')], text);
  const app = await folders.startApp({ claude: [turn], framesPerSecond });
  await app.resize(width, height);
  await app.send('Water the beds on three days a week');
  await app.find({ name: 'Allow once' });
  return app;
}

// The same, once Open diff has opened the change in the side panel.
async function opened(t: TestContext, options: AskingOptions = {}) {
  const app = await asking(t, options);
  await app.click({ name: 'Open diff' });
  await app.find({ name: 'Waiting for your answer', within: SIDE_PANEL });
  return app;
}

test('Claude asks before it writes a file again, showing only what would change in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);

  // When
  await app.find({ name: 'Do you want to make this edit to rota.md?' });

  // Then
  Screenshots.check({ 'changes-prompt': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input', name: 'line-counts', of: [LINE_COUNTS] }, { component: 'claude-input/components/text-box/components/permission-prompt', name: 'change', of: [PERMISSION_PROMPT] }, { component: 'claude-input/components/proposed-diff', name: 'in-prompt', of: [PROMPT_DIFF] }, { component: 'claude-input/components/permission-buttons', name: 'in-prompt', of: [PROMPT_BUTTONS] }] }) });
});

test("a change to text that isn't in the file says so, and shows what Claude replaces", { timeout: TIMEOUT }, async (t) => {
  // Given
  const input = { ...EDIT, old_string: 'The herb bed is watered on Mondays.' };
  const turn = new Turn().call('edit-1', 'Edit', input).ask('ask-1', { ...ASK_EDIT, input }).result('edit-1', 'String to replace not found in file.', { isError: true }).reply('The notes say another day.').lines;
  const app = await asking(t, { turn });

  // When
  await app.find({ pattern: /^notes\.txt doesn't have the text that Claude replaces/ });

  // Then
  Screenshots.check({ 'changes-uncompared': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/permission-prompt', name: 'uncompared-edit', of: [PERMISSION_PROMPT] }, { component: 'claude-input/components/proposed-diff', name: 'uncompared-edit', of: [PROMPT_DIFF] }] }) });
});

test("a file that isn't text can't be compared, so the prompt shows Claude's whole version of it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t, { files: NOT_TEXT });

  // When
  await app.find({ pattern: /^rota\.md isn't a text file now/ });

  // Then
  Screenshots.check({ 'changes-whole-file': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/permission-prompt', name: 'uncompared-file', of: [PERMISSION_PROMPT] }, { component: 'claude-input/components/proposed-diff', name: 'uncompared-file', of: [PROMPT_DIFF] }] }) });
});

test('with more requests waiting, the prompt says how many beside Open diff', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn()
    .call('write-1', 'Write', WRITE)
    .call('edit-1', 'Edit', EDIT)
    .call('bash-1', 'Bash', COMMAND)
    .askTogether({ 'ask-1': ASK_WRITE, 'ask-2': ASK_EDIT, 'ask-3': ASK_COMMAND })
    .result('write-1', 'The file rota.md has been updated.', WRITTEN)
    .result('edit-1', 'The file notes.txt has been updated.')
    .result('bash-1', 'Printed.')
    .reply(REPLY).lines;
  const app = await asking(t, { turn });

  // When
  await app.find({ name: '2 more waiting' });

  // Then
  Screenshots.check({ 'changes-several': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/permission-prompt', name: 'more-waiting', of: [PERMISSION_PROMPT] }, { component: 'claude-input/components/message-list/components/turn-steps', name: 'write-step-running', of: [{ selector: 'div.flex-col:has(> div > svg + span)', pattern: /^Writing rota\.md/, within: CONVERSATION }, { selector: 'div.flex-col:has(> div > svg + span)', pattern: /^Editing notes\.txt/, within: CONVERSATION }] }] }) });
});

test('Open diff opens all of the change in the side panel, beside the chat', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t, { width: BESIDE });

  // When
  await app.click({ name: 'Open diff' });
  await app.find({ name: 'Close diff' });

  // Then
  Screenshots.check({ 'changes-beside': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input', name: 'change-beside', of: [CHAT] }, { component: 'claude-input/components/text-box/components/permission-prompt', name: 'diff-open', of: [PERMISSION_PROMPT] }, { component: 'claude-input/components/proposed-diff', name: 'in-panel', of: [PANEL_DIFF] }, { component: 'claude-input/components/chat-side-panel', name: 'side-panel-tabs-changes', of: [PANEL_TABS] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'waiting', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'answer-note-waiting', of: [ANSWER_NOTE] }, { component: 'common/path-line', name: 'whole', of: [{ selector: 'span.grid[title="rota.md"]', within: SIDE_PANEL }] }] }) });
});

test("once you've answered, the change stays there with your answer", { timeout: TIMEOUT }, async (t) => {
  // Given
  // High enough for all of the turn, as what's masked would otherwise lie under the bar with
  // your message, which the mask would cover.
  const app = await opened(t, { width: BESIDE, height: 760 });

  // When
  await app.click({ name: 'Allow once' });
  await app.find({ name: REPLY });

  // Then
  Screenshots.check({ 'changes-allowed': await app.screenshot({ crops: [{ component: 'claude-input', name: 'diff-long', of: [DIFF] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'allowed', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'answer-note-allowed', of: [ANSWER_NOTE] }] }) });
});

test('Escape in the diff denies the change, as on the prompt', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t, { width: BESIDE });

  // When
  await app.press('Escape');
  await app.find({ name: 'You stopped Claude' });

  // Then
  Screenshots.check({ 'changes-denied': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps', name: 'write-step-stopped', of: [{ selector: 'div.flex-col:has(> div > svg + span)', pattern: /^Writing rota\.md/, within: CONVERSATION }] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'denied', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'answer-note-denied', of: [ANSWER_NOTE] }] }) });
});

test("once you've stopped Claude without answering, the change stays there as Stopped", { timeout: TIMEOUT }, async (t) => {
  // Given
  // One that couldn't be compared, so that this shows Claude's whole version of a file there too.
  const app = await opened(t, { width: BESIDE, files: NOT_TEXT });
  await app.click(SESSION_ROW);

  // When
  await app.press('Escape');
  await app.find({ name: 'Stopped', within: SIDE_PANEL });
  await app.find({ name: 'You stopped Claude' });

  // Then
  Screenshots.check({ 'changes-stopped': await app.screenshot({ crops: [{ component: 'claude-input/components/proposed-diff', name: 'uncompared-file-in-panel', of: [PANEL_DIFF] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'stopped', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'answer-note-stopped', of: [ANSWER_NOTE] }] }) });
});

test('the next change comes in its place, and a commit reported meanwhile only marks Artifacts', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn()
    .call('edit-1', 'Edit', EDIT)
    .call('write-1', 'Write', WRITE)
    .askTogether({ 'ask-1': ASK_EDIT, 'ask-2': ASK_WRITE })
    .reportAfter('ask-1', 'mcp-1', { kind: 'commit', sha: '3f2a9c1', title: 'Water the herb bed on Fridays', branch: 'main' })
    .result('edit-1', 'The file notes.txt has been updated.')
    .result('write-1', 'The file rota.md has been updated.', WRITTEN)
    .reply(REPLY).lines;
  // Slow to draw, so the report comes before the chat has rendered with the next change.
  const app = await opened(t, { width: BESIDE, turn, framesPerSecond: 4 });

  // When
  await app.click({ name: 'Allow once' });
  await app.find({ name: 'rota.md', within: SIDE_PANEL });
  await app.find({ name: 'Artifacts, with something new' });

  // Then
  Screenshots.check({ 'changes-next': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/chat-side-panel', name: 'changes-open', of: [SIDE_PANEL] }, { component: 'claude-input/components/chat-side-panel', name: 'side-panel-tabs-something-new', of: [PANEL_TABS] }, { component: 'sidebar/components/session-list/components/sidebar-tab', name: 'waits-on-you', of: [SESSION_ROW] }] }) });
});

test("in a window too narrow for both, the diff takes the chat's place, with the question at its foot", { timeout: TIMEOUT }, async (t) => {
  // Given
  // As much as it can hold: a long path, more lines than the app shows, and why claude asks.
  const file = 'beds/2026/summer-and-autumn/what-grows-in-each-row-of-every-raised-bed.csv';
  const rows = (plant: string) => Array.from({ length: 3_000 }, (_, row) => `${Math.floor(row / 125) + 1},${(row % 125) + 1},${plant}\n`).join('');
  const input = { file_path: file, content: rows('winter lettuce') };
  const turn = new Turn().call('write-1', 'Write', input).ask('ask-1', { ...ASK_WRITE, input, description: file }).result('write-1', `The file ${file} has been updated.`).reply(REPLY).lines;
  const app = await asking(t, { width: App.NARROWEST, turn, files: { [file]: rows('lettuce') } });

  // When
  await app.click({ name: 'Open diff' });
  await app.find({ name: 'Allow once', within: SIDE_PANEL });

  // Then
  Screenshots.check({ 'changes-narrow': await app.screenshot({ crops: [{ component: 'claude-input', name: 'change-over-the-chat', of: [CHAT] }, { component: 'claude-input/components/proposed-diff', name: 'truncated', of: [PANEL_DIFF] }, { component: 'claude-input/components/permission-buttons', name: 'in-panel', of: [PANEL_BUTTONS] }, { component: 'claude-input/components/chat-side-panel/components/change-view', name: 'over-the-chat', of: [SIDE_PANEL] }, { component: 'common/path-line', name: 'shortened', of: [{ selector: 'span.grid[title$="every-raised-bed.csv"]', within: SIDE_PANEL }] }] }) });
});

test('your answer there gives the chat back', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t);

  // When
  await app.click({ name: 'Allow once', within: SIDE_PANEL });
  await app.find({ name: REPLY });

  // Then
  Screenshots.check({ 'changes-narrow-allowed': await app.screenshot() });
});

test('Escape there gives the chat back without an answer', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await opened(t);

  // When
  await app.press('Escape');
  await app.waitForFocus({ name: 'Open diff' });

  // Then
  Screenshots.check({ 'changes-narrow-closed': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('Escape there gives the chat back in its place, even as the diff still slides in', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await asking(t);
  await app.click({ name: 'Open diff' });
  // Tab gives the focus to a button of the diff's, still out of view at the right, which the
  // page would scroll to if it could.
  await app.press('Tab');

  // When
  await app.press('Escape');
  await app.waitForFocus({ name: 'Open diff' });

  // Then
  Screenshots.check({ 'changes-narrow-closed': await app.screenshot({ mask: [THINKING_ROW] }) });
});
