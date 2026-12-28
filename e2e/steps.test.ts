// What a chat shows of Claude's work and of how a turn ended, with turns scripted for
// the mock claude (see lib/turn.ts): a run of calls folded into one line, and open, a
// call that failed, a command open on what it printed, a summary of Claude's thinking,
// an edit's diff, a file it created, a reply drawn from its Markdown with links that
// open outside the app, a turn that went wrong, a project whose folder has gone, and
// the context meter and usage-limit indicator under the text box (see
// app/ui/src/components/claude-input/components/message-list/ and text-box/), with the
// banner over the chat once a limit is reached and Settings' Usage tab, which show how
// much of the plan is used.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';

const TIMEOUT = 300_000;

// The line over each of Claude's answers, a fold when it took steps on the way.
const WORKED_FOR_LINE = { pattern: /^Worked for \d+s$/ };

// The line that sums up a run of calls, and opens onto a line for each.
const RUN = { selector: 'button', pattern: /^Ran 3 tool calls/ };

// The Copy button under the last reply, the start of its row of buttons.
const LAST_COPY = { name: 'Copy message as Markdown', nth: -1 };

// The Fork button under the last reply, the end of its row of buttons.
const LAST_FORK = { pattern: /^Fork this session/, nth: -1 };

// The conversation, above the text box.
const CONVERSATION = { selector: '[role="log"][aria-label="Conversation"]' };

// The usage-limit indicator in the text box's row of tools.
const USAGE_INDICATOR = { selector: 'button.usage-limit-indicator' };

// The context meter in the text box's row of tools.
const CONTEXT_METER = { selector: '[role="progressbar"][aria-label="Context window used"]' };

// A tooltip or menu that floats over the page, as Radix places it.
const POPPER = { selector: '[data-radix-popper-content-wrapper]' };

// A message of yours in the conversation, with the files sent with it.
const USER_MESSAGE = { selector: '[data-turn-start]' };

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The banner over the chat once a usage limit is reached.
const USAGE_BANNER = { selector: '[role="status"]', pattern: /^You've hit your/ };

// The centre panel, with the page or chat in it and any banner over it.
const MAIN = { selector: 'main' };

// Settings' Usage tab.
const USAGE_TAB = { selector: 'section', name: 'Usage' };

// The last item of the reply's numbered list, the first line of it in view.
const REPLY_LIST_END = { selector: '.reply-markdown li', name: 'A herb bed open to everyone' };

// The reply's last line, with its links.
const REPLY_LINKS = { selector: '.reply-markdown p', pattern: /^See the hose rota/ };

// The summary of Claude's thinking, drawn from its Markdown in grey.
const THINKING_TEXT = { selector: '.reply-markdown-thinking' };

// The diff under a file Claude changed, in the conversation.
const DIFF = { selector: 'div.overflow-hidden.rounded-lg:has(> .font-mono)', within: CONVERSATION };
const HOUR = 60 * 60_000;

// What a file of the garden's notes holds, as Claude's Read shows it.
const NOTES = '1\tThe community garden on Elm Street opened in April.\n2\tEach bed is rented for a season.';

// A reply in Markdown, with a heading, a list, a table, code in TypeScript, a diff, and
// links to a web page and to a file in the folder the chat works in.
const MARKDOWN = [
  "## The garden's plan",
  '',
  'The committee wants **three things** this year:',
  '',
  '1. A tool shed',
  '2. A shared `compost` area',
  '3. A herb bed open to everyone',
  '',
  '```ts',
  'const beds = 24;',
  'console.log(`${beds} beds are rented`);',
  '```',
  '',
  '```diff',
  '- one bed left untended since June',
  '+ every bed tended',
  '```',
  '',
  '| Bed | Household |',
  '| --- | --- |',
  '| 1 | Okafor |',
  '| 2 | Lindqvist |',
  '',
  "See [the hose rota](rota.md) and [the city's page on gardens](https://example.com/gardens).",
].join('\n');

// An app in which the message sent has had Claude's answer, from turn, with the folder
// the chat works in holding the hose rota.
async function answered(t: TestContext, turn: TurnLine[]) {
  const folders = AppFolders.make(t);
  folders.write(['start', 'rota.md'], '# Hose rota\n');
  const app = await folders.startApp({ claude: [turn] });
  await app.send('What does the committee want?');
  await app.find({ pattern: /^Worked for \d+s$/ });
  return app;
}

test('a run of calls folds into one line that sums them up, under how long Claude worked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn()
    .call('read-1', 'Read', { file_path: 'notes.txt' })
    .result('read-1', NOTES)
    .call('read-2', 'Read', { file_path: 'rota.md' })
    .result('read-2', '1\t# Hose rota')
    .call('grep-1', 'Grep', { pattern: 'hose', path: '.' })
    .result('grep-1', 'Found 2 files\nnotes.txt\nrota.md')
    .reply('The notes and the rota both mention the hose.').lines;
  const app = await answered(t, turn);

  // When
  await app.click({ selector: 'button', pattern: /^Worked for/ });
  await app.find({ pattern: /^Read 2 files/ });

  // Then
  Screenshots.check({ 'steps-run': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'worked-for-open', of: [WORKED_FOR_LINE, { selector: 'button', pattern: /^Read 2 files/ }] }, { component: 'claude-input/components/message-list/components/turn-steps/components/step-run', name: 'folded', of: [{ selector: 'button', pattern: /^Read 2 files/ }] }, { component: 'claude-input/components/message-list/components/turn/components/user-message', name: 'short', of: [USER_MESSAGE] }] }) });
});

test('a run of calls opens onto a line for each, and says how many exited with an error code', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn()
    .call('read-1', 'Read', { file_path: 'notes.txt' })
    .result('read-1', NOTES)
    .call('bash-1', 'Bash', { command: 'npx cspell notes.txt', description: 'Check the spelling' })
    .result('bash-1', 'Exit code 1\nnotes.txt:2:18 - Unknown word (rentted)', { isError: true })
    .call('grep-1', 'Grep', { pattern: 'hose', path: '.' })
    .result('grep-1', 'Found 2 files\nnotes.txt\nrota.md')
    .reply('One word in the notes is misspelled.').lines;
  const app = await answered(t, turn);
  await app.click({ selector: 'button', pattern: /^Worked for/ });

  // When
  await app.click(RUN);
  await app.find({ selector: 'button', pattern: /^Check the spelling/ });

  // Then
  Screenshots.check({ 'steps-run-opened': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps/components/step-run', name: 'open', of: [RUN, { selector: 'button', pattern: /^Check the spelling/ }, { selector: 'button', pattern: /^(Searched|Grep)/ }] }] }) });
});

test('a call that failed stays in view under how long Claude worked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn()
    .call('read-1', 'Read', { file_path: 'plan.md' })
    .result('read-1', '<tool_use_error>File does not exist.</tool_use_error>', { isError: true })
    .reply("There's no plan.md in the project.").lines;

  // When
  const app = await answered(t, turn);

  // Then
  Screenshots.check({ 'steps-failed-call': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps/components/step-run/components/step-row', name: 'failed', of: [{ selector: 'button', pattern: /^Read plan\.md/ }] }] }) });
});

test("a command that exited with an error code isn't a failed call, and folds away", { timeout: TIMEOUT }, async (t) => {
  // Given
  // As a search that finds nothing exits 1.
  const turn = new Turn()
    .call('bash-1', 'Bash', { command: 'npx cspell notes.txt', description: 'Check the spelling' })
    .result('bash-1', 'Exit code 127\nsh: cspell: command not found', { isError: true })
    .reply("I couldn't check the spelling: cspell isn't installed.").lines;

  // When
  const app = await answered(t, turn);

  // Then
  Screenshots.check({ 'steps-exited-non-zero': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'worked-for-folded', of: [WORKED_FOR_LINE] }] }) });
});

test('a command opens onto what it ran and what it printed', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn()
    .call('bash-1', 'Bash', { command: 'npx markdown-link-check --quiet --config .links.json notes.txt rota.md beds.md suppers.md && npx prettier --check .', description: 'Check the links and the formatting' })
    .result('bash-1', 'Exit code 1\nnotes.txt: all 14 links work\nrota.md: https://example.com/gardens/elm-street/rota/2026/may-to-september answered 404 Not Found\nbeds.md: all 3 links work', { isError: true })
    .reply("One of the rota's links is broken.").lines;
  const app = await answered(t, turn);
  await app.click({ selector: 'button', pattern: /^Worked for/ });

  // When
  await app.click({ selector: 'button', pattern: /^Check the links/ });
  await app.find({ pattern: /all 14 links work/ });

  // Then
  Screenshots.check({ 'steps-command-opened': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps/components/step-run/components/step-row', name: 'command-open', of: [{ selector: 'div.min-w-0.max-w-full:has(> button[aria-expanded="true"])', pattern: /^Check the links/ }] }, { component: 'claude-input/components/message-list/components/turn-steps/components/step-run/components/step-row/components/command-body', name: 'output', of: [{ selector: '.step-command' }] }] }) });
});

test("a summary of Claude's thinking shows among its steps", { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn()
    .thinking('The committee listed three wishes: a shed, compost and a herb bed. The supper is separate.')
    .call('read-1', 'Read', { file_path: 'notes.txt' })
    .result('read-1', NOTES)
    .reply('It wants a shed, a compost area and a herb bed.').lines;
  const app = await answered(t, turn);

  // When
  await app.click({ selector: 'button', pattern: /^Worked for/ });
  await app.find({ name: 'Thought' });

  // Then
  Screenshots.check({ 'steps-thinking': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps/components/step-run/components/step-row', name: 'folded', of: [{ selector: 'button', pattern: /^Read notes\.txt/ }] }, { component: 'claude-input/components/step-text', name: 'thinking', of: [{ selector: 'div.border-l-2', pattern: /^Thought/ }, { selector: 'button', pattern: /^Read notes\.txt/ }] }, { component: 'claude-input/components/step-text/components/thinking-step', name: 'summary', of: [{ selector: 'div.border-l-2', pattern: /^Thought/ }] }, { component: 'claude-input/components/message-list/components/turn', name: 'reply-with-thinking', of: [WORKED_FOR_LINE, LAST_COPY, LAST_FORK, { name: 'It wants a shed, a compost area and a herb bed.' }, { selector: 'div.border-l-2', pattern: /^Thought/ }] }, { component: 'reply-markdown', name: 'thinking', of: [THINKING_TEXT] }] }) });
});

test('each file Claude changes shows its diff, open, under how long it worked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const patch = [{ oldStart: 11, oldLines: 2, newStart: 11, newLines: 2, lines: [' Problems so far: slugs in the lettuce,', '-one bed left untended since June.', '+every bed tended since the rota began.'] }];
  const turn = new Turn()
    .call('edit-1', 'Edit', { file_path: 'notes.txt', old_string: 'one bed left untended since June.', new_string: 'every bed tended since the rota began.' })
    .result('edit-1', 'The file notes.txt has been updated.', { details: { filePath: 'notes.txt', structuredPatch: patch } })
    .reply('I noted that every bed is tended now.').lines;

  // When
  const app = await answered(t, turn);

  // Then
  Screenshots.check({ 'steps-edit': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'worked-for-plain', of: [WORKED_FOR_LINE] }, { component: 'claude-input/components/message-list/components/turn-steps', name: 'write-step-diff', of: [{ selector: 'div.flex-col:has(> div > svg + span)', pattern: /^Edited notes\.txt/, within: CONVERSATION }] }, { component: 'claude-input', name: 'diff-edit', of: [DIFF] }] }) });
});

test('a file Claude creates shows its lines, and a change that failed says why', { timeout: TIMEOUT }, async (t) => {
  // Given
  const content = '# Beds\n\nTwenty-four raised beds, each rented for a season.\n';
  const turn = new Turn()
    .call('write-1', 'Write', { file_path: 'beds.md', content })
    .result('write-1', 'File created successfully at: beds.md', { details: { type: 'create', filePath: 'beds.md', content, structuredPatch: [] } })
    .call('edit-1', 'Edit', { file_path: 'notes.txt', old_string: 'thirty beds', new_string: 'twenty-four beds' })
    .result('edit-1', '<tool_use_error>String to replace not found in file.</tool_use_error>', { isError: true })
    .reply('The beds have a page of their own now.').lines;

  // When
  const app = await answered(t, turn);

  // Then
  Screenshots.check({ 'steps-file-created': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn-steps', name: 'write-step-created', of: [{ selector: 'div.flex-col:has(> div > svg + span)', pattern: /^Created beds\.md/, within: CONVERSATION }] }, { component: 'claude-input/components/message-list/components/turn-steps', name: 'write-step-failed', of: [{ selector: 'div.flex-col:has(> div > svg + span)', pattern: /^(Edit|Edited|Editing) notes\.txt/, within: CONVERSATION }] }] }) });
});

test("Claude's reply is drawn from its Markdown, with syntax highlighting in its code", { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn().reply(MARKDOWN).lines;

  // When
  const app = await answered(t, turn);
  await app.find({ name: "The garden's plan" });

  // Then
  Screenshots.check({ 'steps-markdown': await app.screenshot({ crops: [{ component: 'reply-markdown', name: 'code-diff-table-links', of: [REPLY_LIST_END, REPLY_LINKS] }] }) });
});

test('a link to a web page in a reply opens in the browser', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answered(t, new Turn().reply(MARKDOWN).lines);

  // When
  await app.click({ name: "the city's page on gardens" });
  // An app run hidden, as the tests run it, says what it would open.
  const line = await app.waitForPrinted(/Hidden, so not opening https?:/);

  // Then
  assert.match(line, /Hidden, so not opening https:\/\/example\.com\/gardens$/);
});

test("a link to a file in a reply opens it in the system's app for it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answered(t, new Turn().reply(MARKDOWN).lines);

  // When
  await app.click({ name: 'the hose rota' });
  const line = await app.waitForPrinted(/Hidden, so not (opening|showing) .*rota/);

  // Then
  assert.match(line, /Hidden, so not opening .*[\\/]start[\\/]rota\.md$/);
});

test('a turn that went wrong says Claude ran into a problem, and why', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn().thinking().error('API Error: 529 Overloaded. Try again in a moment, or see https://status.example.com for updates.').lines;

  // When
  const app = await answered(t, turn);
  await app.find({ name: 'Claude ran into a problem' });

  // Then
  Screenshots.check({ 'steps-error': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'turn-error', of: [{ selector: '[role="alert"]', pattern: /^Claude ran into a problem/ }] }] }) });
});

test("a message in a project whose folder has gone says so, as claude can't start there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions({ tabs: [{ id: 1, title: 'Session 1', projectId: 1 }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'Gone', path: '/no-such-folder', open: true }], nextProjectId: 2 });
  const app = await folders.startApp({ summingClaude: true });

  // When
  await app.send('Sum up notes.txt');
  await app.find({ name: 'Claude ran into a problem' });

  // Then
  Screenshots.check({ 'steps-folder-gone': await app.screenshot() });
});

test('an indicator beside the context meter warns as Claude Code warns of a usage limit', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn().usage(91, App.NOW + 2 * HOUR).reply('Done.').lines;

  // When
  const app = await answered(t, turn);

  // Then
  Screenshots.check({ 'steps-usage-warning': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/usage-limit-indicator', name: 'approaching', of: [USAGE_INDICATOR] }, { component: 'claude-input/components/text-box/components/context-meter', name: 'normal', of: [CONTEXT_METER] }] }) });
});

test('pointing at the usage-limit indicator names the limit, how much of it is used, and when it resets', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answered(t, new Turn().usage(91, App.NOW + 2 * HOUR).reply('Done.').lines);

  // When
  await app.hover({ selector: 'button', pattern: /^Approaching your 5-hour limit\./ });

  // Then
  Screenshots.check({ 'steps-usage-tooltip': await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/text-box/components/usage-limit-indicator', name: 'tooltip', of: [USAGE_INDICATOR, { selector: '.usage-limit-tooltip' }] }] }) });
});

test('once a usage limit is reached, the indicator is a clock and a banner over the chat says when it resets', { timeout: TIMEOUT }, async (t) => {
  // Given
  const turn = new Turn().usage(100, App.NOW + 3 * HOUR).reply('Done.').lines;

  // When
  const app = await answered(t, turn);

  // Then
  Screenshots.check({ 'steps-usage-reached': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/usage-limit-indicator', name: 'reached', of: [USAGE_INDICATOR] }, { component: '', name: 'centre-panel-usage-limit-banner', of: [CENTRE_PANEL] }, { component: 'usage-limit-banner', name: 'limit-reached', of: [USAGE_BANNER] }] }) });
});

test("the usage-limit indicator opens Settings' Usage tab, with each limit claude reported", { timeout: TIMEOUT }, async (t) => {
  // Given
  // Each limit resets 20 seconds past a whole minute from the clock's start, so the time
  // left to it reads the same for the test's first 50 seconds.
  const windows = {
    five_hour: { percent: 40, resetsAt: App.NOW + 3.5 * HOUR + 20_000 },
    seven_day: { percent: 84, resetsAt: App.NOW + 46 * HOUR + 20_000 },
  };
  const app = await answered(t, new Turn().limits(windows, 'seven_day', 'allowed_warning').reply('Done.').lines);

  // When
  await app.click({ selector: 'button', pattern: /^Approaching your weekly limit\./ });
  await app.find({ name: 'Weekly limit' });

  // Then
  Screenshots.check({ 'steps-usage-settings': await app.screenshot({ crops: [{ component: 'settings-page', name: 'usage-tab', of: [MAIN] }, { component: 'settings-page/components/usage-tab', name: 'limits', of: [USAGE_TAB] }] }) });
});

test("a limit that's reached is red in Settings' Usage tab", { timeout: TIMEOUT }, async (t) => {
  // Given
  // Each resets 20 seconds past a whole minute from the clock's start, as above.
  const windows = {
    five_hour: { percent: 100, resetsAt: App.NOW + 3.5 * HOUR + 20_000 },
    seven_day: { percent: 62, resetsAt: App.NOW + 46 * HOUR + 20_000 },
  };
  const app = await answered(t, new Turn().limits(windows, 'five_hour', 'rejected').reply('Done.').lines);

  // When
  await app.click(USAGE_INDICATOR);
  await app.find({ name: 'Weekly limit' });

  // Then
  Screenshots.check({ 'steps-usage-settings-reached': await app.screenshot({ crops: [{ component: 'settings-page/components/usage-tab', name: 'limit-reached', of: [USAGE_TAB] }] }) });
});

test("Settings' Usage tab says when no answer has said how much of the plan is used yet", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'Usage' });
  await app.find({ name: 'No reading yet' });

  // Then
  Screenshots.check({ 'steps-usage-none': await app.screenshot({ crops: [{ component: 'settings-page/components/usage-tab', name: 'no-reading', of: [USAGE_TAB] }] }) });
});

test('pointing at the context meter says how full the context window is', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answered(t, new Turn().reply('Done.', 84_000).lines);

  // When
  await app.hover({ name: 'Context window used' });

  // Then
  Screenshots.check({ 'steps-context': await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/text-box/components/context-meter', name: 'tooltip', of: [CONTEXT_METER, POPPER] }] }) });
});

test('the context meter turns amber, then red, as the context window fills up, and says what that means for your next message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().reply('The beds are listed.', 150_000).lines, new Turn().reply('The hoses are listed too.', 190_000).lines] });

  // When
  await app.send('List the beds');
  await app.find({ name: 'The beds are listed.' });
  await app.hover({ name: 'Context window used' });
  await app.find({ pattern: /^The context window is almost full/ });
  const amber = await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/text-box/components/context-meter', name: 'almost-full', of: [CONTEXT_METER, POPPER] }] });
  await app.send('List the hoses');
  await app.find({ name: 'The hoses are listed too.' });
  await app.hover({ name: 'Context window used' });
  await app.find({ pattern: /^The next turn may not fit/ });
  const red = await app.screenshot({ pointing: true, crops: [{ component: 'claude-input/components/text-box/components/context-meter', name: 'full', of: [CONTEXT_METER, POPPER] }] });

  // Then
  Screenshots.check({ 'steps-context-almost-full': amber, 'steps-context-full': red });
});
