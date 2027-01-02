// The subagents Claude starts: each on a timeline in the conversation, with its prompt and
// its own calls, the agents pill under the text box, and the agent map it opens, with a
// card for each subagent and its transcript (see app/ui/src/components/claude-input/
// components/agent-step/, agent-map/ and text-box/).
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The dialog that's open, the first of them when one is over another.
const DIALOG = { selector: '[role="dialog"]' };

// The dialog on top, such as a card over the dialog that opened it.
const TOP_DIALOG = { selector: '[role="dialog"]', nth: -1 };

// The row at the end of the conversation while Claude works, which never holds still.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// The agents pill under the text box, which counts the subagents at work.
const AGENTS_PILL = { selector: 'button', pattern: /^\d+ agents? · / };

// The figures of a subagent at work, on the agent map and on its card, once how long it has
// worked, which counts up each second, has two digits, as in the reference screenshots: a mask
// hides them, but not how wide they are.
const COUNTING_FIGURES = { selector: '.tabular-nums', pattern: /^\d\ds · 1\.2k tokens$/ };

// What Read gave of the garden's notes.
const NOTES = '1\tThe community garden on Elm Street opened in April with twenty-four raised beds.';

// A turn in which Claude starts a subagent that counts the beds, which reads the notes
// and searches them, and one in the background that checks the hose rota, which reads it
// a few seconds after Claude's answer, then ends, when ending asks, or works on. The
// times between their steps are set so that how long each worked is whole seconds and a
// half: 1.5s, and 4.5s for the one in the background.
function agents(ending: boolean) {
  const turn = new Turn()
    .call('agent-1', 'Agent', { description: 'Count the beds', prompt: 'Read notes.txt and count the raised beds. Report the number.', subagent_type: 'general-purpose' })
    .system('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', subagent_type: 'general-purpose', is_backgrounded: false, description: 'Count the beds' })
    .prompt('Read notes.txt and count the raised beds. Report the number.', 'agent-1')
    .call('a1-read', 'Read', { file_path: 'notes.txt' }, 'agent-1')
    .result('a1-read', NOTES, { parent: 'agent-1' })
    .call('a1-grep', 'Grep', { pattern: 'raised beds', path: 'notes.txt', output_mode: 'count' }, 'agent-1')
    .result('a1-grep', '1', { parent: 'agent-1' })
    .system('task_progress', { task_id: 'task-1', tool_use_id: 'agent-1', description: 'Counting the beds', usage: { total_tokens: 18_400, tool_uses: 2 } })
    .wait(1_100)
    .system('task_updated', { task_id: 'task-1', patch: { status: 'completed' } })
    .resultBlocks('agent-1', [{ type: 'text', text: 'There are 24 raised beds.' }], { details: { totalTokens: 18_400, totalToolUseCount: 2 } })
    .call('agent-2', 'Agent', { description: 'Check the hose rota', prompt: 'Check that the hose rota covers every weekend in May.', run_in_background: true })
    .system('task_started', { task_id: 'task-2', tool_use_id: 'agent-2', is_backgrounded: true, description: 'Check the hose rota' })
    .result('agent-2', 'Async agent launched successfully.')
    .reply('There are 24 raised beds. A subagent is checking the hose rota in the background.')
    .wait(2_500)
    .system('task_progress', { task_id: 'task-2', tool_use_id: 'agent-2', description: 'Reading rota.md', usage: { total_tokens: 1_200, tool_uses: 1 } });
  if (ending) turn.wait(1_000).system('task_notification', { task_id: 'task-2', tool_use_id: 'agent-2', status: 'completed', usage: { total_tokens: 2_400 } });
  return turn.lines;
}
const AGENTS = agents(true);

// What a subagent is asked, and a page it fetches, whose URL is as long as they get.
const ROTA_PROMPT = 'Check the hose rota against the list of beds, and put right what is wrong in it. Leave the weekends as they are.';
const GUIDE = 'https://example.com/guides/watering/raised-beds/how-often-to-water-in-a-dry-summer-and-when-to-stop';

// A turn in which a subagent takes a step of each kind that its timeline draws in a way of
// its own: its todos, a command, a page it fetches, a search for files, an edit, a search
// of the web, which shows as any other tool does, and an MCP server's tool, which fails.
const EVERY_STEP = new Turn()
  .call('agent-1', 'Agent', { description: 'Put the hose rota right', prompt: ROTA_PROMPT, subagent_type: 'general-purpose' })
  .system('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', subagent_type: 'general-purpose', is_backgrounded: false, description: 'Put the hose rota right' })
  .prompt(ROTA_PROMPT, 'agent-1')
  .call(
    'a1-todos',
    'TodoWrite',
    {
      todos: [
        { content: 'Compare the rota with the list of beds', status: 'completed' },
        { content: 'Put the beds that are missing from the rota on it, on the days that have the fewest', status: 'in_progress' },
        { content: 'Tell the committee', status: 'pending' },
      ],
    },
    'agent-1',
  )
  .result('a1-todos', 'Todos have been modified successfully.', { parent: 'agent-1' })
  .call('a1-bash', 'Bash', { command: 'npx csv-compare beds.csv rota.csv --key bed --ignore "notes,last watered" --format text' }, 'agent-1')
  .result('a1-bash', 'In beds.csv but not in rota.csv:\nbed 7, Okafor\nbed 19, Lindqvist', { parent: 'agent-1' })
  .call('a1-fetch', 'WebFetch', { url: GUIDE, prompt: 'How often?' }, 'agent-1')
  .result('a1-fetch', 'Twice a week.', { parent: 'agent-1' })
  .call('a1-glob', 'Glob', { pattern: '**/*rota*' }, 'agent-1')
  .result('a1-glob', 'rota.csv\narchive/rota-2025.csv', { parent: 'agent-1' })
  .call('a1-edit', 'Edit', { file_path: 'rota.csv', old_string: 'Tuesday,3', new_string: 'Tuesday,3\nTuesday,7' }, 'agent-1')
  .result('a1-edit', 'The file rota.csv has been updated.', {
    parent: 'agent-1',
    details: { filePath: 'rota.csv', structuredPatch: [{ oldStart: 4, oldLines: 2, newStart: 4, newLines: 3, lines: [' Tuesday,3', '+Tuesday,7', ' Wednesday,4'] }] },
  })
  .call('a1-search', 'WebSearch', { query: 'hose timer for two taps that runs without a mains supply', allowed_domains: ['example.com'] }, 'agent-1')
  .result('a1-search', 'Three timers run on batteries: https://example.com/shop/watering/timers/battery/two-taps', { parent: 'agent-1' })
  .call('a1-event', 'mcp__garden_calendar__create_event', { title: 'Water bed 7' }, 'agent-1')
  .result('a1-event', 'Error: the calendar "Elm Street garden" is shared with you to read only, so nothing can be added to it.', { isError: true, parent: 'agent-1' })
  .resultBlocks('agent-1', [{ type: 'text', text: 'Bed 7 is on the rota.' }], { details: { totalTokens: 21_300, totalToolUseCount: 7 } })
  .reply('Bed 7 was missing from the rota, and is on it now.').lines;

// A turn in which a subagent has read the notes, and searches them for as long as a test takes.
const SEARCHING = new Turn()
  .call('agent-1', 'Agent', { description: 'Count the beds', prompt: 'Read notes.txt and count the raised beds. Report the number.', subagent_type: 'general-purpose' })
  .system('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', subagent_type: 'general-purpose', is_backgrounded: false, description: 'Count the beds' })
  .prompt('Read notes.txt and count the raised beds. Report the number.', 'agent-1')
  .call('a1-read', 'Read', { file_path: 'notes.txt' }, 'agent-1')
  .result('a1-read', NOTES, { parent: 'agent-1' })
  .system('task_progress', { task_id: 'task-1', tool_use_id: 'agent-1', description: 'Counting the beds', usage: { total_tokens: 1_200, tool_uses: 1 } })
  .call('a1-grep', 'Grep', { pattern: 'raised beds', path: 'notes.txt', output_mode: 'count' }, 'agent-1')
  .wait(TIMEOUT)
  .reply('There are 24 raised beds.').lines;

// A turn in which a subagent fails as the request to its model does, once it has read the notes,
// and one in the background fails after Claude's answer.
const FAILING = new Turn()
  .call('agent-1', 'Agent', { description: 'Count the beds', prompt: 'Read notes.txt and count the raised beds. Report the number.', subagent_type: 'general-purpose' })
  .system('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', subagent_type: 'general-purpose', is_backgrounded: false, description: 'Count the beds' })
  .prompt('Read notes.txt and count the raised beds. Report the number.', 'agent-1')
  .call('a1-read', 'Read', { file_path: 'notes.txt' }, 'agent-1')
  .result('a1-read', NOTES, { parent: 'agent-1' })
  .result('agent-1', 'API Error: 529 Overloaded', { isError: true })
  .call('agent-2', 'Agent', { description: 'Check the hose rota', prompt: 'Check that the hose rota covers every weekend in May.', run_in_background: true })
  .system('task_started', { task_id: 'task-2', tool_use_id: 'agent-2', is_backgrounded: true, description: 'Check the hose rota' })
  .result('agent-2', 'Async agent launched successfully.')
  .reply('There are 24 raised beds: the subagent failed, so I counted them. Another is checking the hose rota.')
  .system('task_notification', { task_id: 'task-2', tool_use_id: 'agent-2', status: 'failed', usage: { total_tokens: 900 } }).lines;

// An app in which Claude has answered with its subagents' work (see AGENTS), and its
// subagent in the background has ended since.
async function agentsDone(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [AGENTS] });
  await app.send('How many beds are there, and is the rota right?');
  await app.find({ pattern: /^There are 24 raised beds\. A subagent/ });
  await app.waitUntilGone({ pattern: /^Working in the background/ });
  return app;
}

test('a subagent shows on a timeline, with its prompt and its calls, and one in the background says how it ended', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [AGENTS] });

  // When
  await app.send('How many beds are there, and is the rota right?');
  await app.find({ pattern: /^There are 24 raised beds\. A subagent/ });
  await app.waitUntilGone({ pattern: /^Working in the background/ });

  // Then
  Screenshots.check({ 'agents-timeline': await app.screenshot({ crops: [{ component: 'claude-input', name: 'agent-dot-finished', of: [{ selector: 'p', name: 'Finished' }] }, { component: 'claude-input/components/text-box', name: 'agents-pill-none-working', of: [{ selector: 'button', pattern: /^0 agents · / }] }, { component: 'claude-input/components/agent-step', name: 'foreground-with-calls', of: [{ selector: 'div:has(> .timeline-step[data-first])', pattern: /^Agent: Count the beds/ }] }, { component: 'claude-input/components/agent-step', name: 'background-finished', of: [{ selector: 'div:has(> .timeline-step[data-first])', pattern: /^Agent: Check the hose rota/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step', name: 'read', of: [{ selector: '.timeline-step', pattern: /^Read notes.txt/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step/components/tool-call-box', name: 'in', of: [{ selector: 'div:has(> .col-span-full)', pattern: /^IN Read notes\.txt and count/ }] }] }) });
});

test('each kind of step a subagent takes shows on its timeline with what came of it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [EVERY_STEP] });
  // As high as the whole timeline.
  await app.resize(800, 1400);

  // When
  await app.send('Is every bed on the hose rota?');
  await app.find({ pattern: /^Bed 7 was missing/ });
  await app.find({ pattern: /^Worked for \d+s$/ });

  // Then
  Screenshots.check({ 'agents-steps': await app.screenshot({ crops: [{ component: 'claude-input/components/agent-step', name: 'every-kind-of-step', of: [{ selector: 'div:has(> .timeline-step[data-first])', pattern: /^Agent: Put the hose rota right/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step', name: 'todos', of: [{ selector: '.timeline-step', pattern: /^Update Todos/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step', name: 'command', of: [{ selector: '.timeline-step', pattern: /^Bash npx csv-compare/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step', name: 'web-fetch', of: [{ selector: '.timeline-step', pattern: /^Web Fetch/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step', name: 'glob', of: [{ selector: '.timeline-step', pattern: /^Glob/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step', name: 'edit', of: [{ selector: '.timeline-step', pattern: /^Edit rota.csv/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step', name: 'failed', of: [{ selector: '.timeline-step', pattern: /^Garden Calendar/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step/components/tool-call-box', name: 'in-and-out', of: [{ selector: 'div:has(> .col-span-full)', pattern: /^IN npx csv-compare/ }] }, { component: 'claude-input/components/agent-step/components/timeline-step/components/tool-call-box', name: 'error', of: [{ selector: 'div:has(> .col-span-full)', pattern: /^OUT Error: the calendar/ }] }] }) });
});

test('a subagent at work in the background says what it does, and the agents pill counts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [agents(false)] });

  // When
  await app.send('How many beds are there, and is the rota right?');
  await app.find({ name: 'Working in the background: Reading rota.md' });

  // Then
  Screenshots.check({ 'agents-working': await app.screenshot({ crops: [{ component: 'claude-input', name: 'agent-dot-working', of: [{ selector: 'p', pattern: /^Working in the background/ }] }, { component: 'claude-input/components/text-box', name: 'agents-pill-working', of: [{ selector: 'button', pattern: /^1 agent · / }] }, { component: 'claude-input/components/agent-step', name: 'background-working', of: [{ selector: 'div:has(> .timeline-step[data-first])', pattern: /^Agent: Check the hose rota/ }] }] }) });
});

test('the agents pill opens the agent map, with a row for each subagent', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);

  // When
  await app.click({ pattern: /^0 agents · / });
  await app.find({ name: 'Agent map' });

  // Then
  Screenshots.check({ 'agents-map': await app.screenshot({ crops: [{ component: 'claude-input/components/agent-map', name: 'two-subagents', of: [DIALOG] }] }) });
});

test("a subagent at work shows the call it waits on, and the agent map and its card, which has Stop agent, count up how long", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [SEARCHING] });
  // High enough for the row that says what Claude's doing to end well over the dialogs, as its
  // mask would paint over them.
  await app.resize(800, 1200);
  await app.send('How many beds are there?');

  // When
  await app.find({ selector: '.timeline-step', pattern: /^Grep/ });
  // From here on, the time passes only as the test says, or on a slow machine, the subagent would
  // have worked for a minute or more by the last screenshot, in more than two digits.
  await app.pauseClock();
  const timeline = await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/agent-step', name: 'foreground-working', of: [{ selector: 'div:has(> .timeline-step[data-first])', pattern: /^Agent: Count the beds/ }] }] });
  await app.click(AGENTS_PILL);
  await app.find({ name: 'Agent map' });
  await app.advanceClock(10_000);
  await app.find(COUNTING_FIGURES);
  const map = await app.screenshot({ mask: [THINKING_ROW, COUNTING_FIGURES], crops: [{ component: 'claude-input/components/agent-map', name: 'one-working', of: [DIALOG] }] });
  await app.click({ name: 'Count the beds', within: DIALOG });
  await app.find({ name: 'Stop agent' });
  const card = await app.screenshot({ mask: [THINKING_ROW, { ...COUNTING_FIGURES, within: TOP_DIALOG }], crops: [{ component: 'claude-input/components/agent-map', name: 'agent-card-working', of: [TOP_DIALOG] }] });

  // Then
  Screenshots.check({ 'agents-searching': timeline, 'agents-searching-map': map, 'agents-searching-card': card });
});

test("a subagent's row opens its card over the agent map", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);
  await app.click({ pattern: /^0 agents · / });

  // When
  await app.click({ name: 'Count the beds', within: { selector: '[role="dialog"]' } });
  await app.find({ name: 'Open transcript' });

  // Then
  Screenshots.check({ 'agents-card': await app.screenshot({ crops: [{ component: 'claude-input/components/agent-map', name: 'agent-card-finished', of: [TOP_DIALOG] }] }) });
});

test('a subagent that failed is red on its timeline, in the agents pill and on the agent map, and its card says why', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FAILING] });
  await app.send('How many beds are there, and is the rota right?');

  // When
  await app.find({ selector: 'p', name: 'Failed' });
  const timeline = await app.screenshot({ crops: [{ component: 'claude-input', name: 'agent-dot-failed', of: [{ selector: 'p', name: 'Failed' }] }, { component: 'claude-input/components/text-box', name: 'agents-pill-failed', of: [AGENTS_PILL] }, { component: 'claude-input/components/agent-step', name: 'foreground-failed', of: [{ selector: 'div:has(> .timeline-step[data-first])', pattern: /^Agent: Count the beds/ }] }, { component: 'claude-input/components/agent-step', name: 'background-failed', of: [{ selector: 'div:has(> .timeline-step[data-first])', pattern: /^Agent: Check the hose rota/ }] }] });
  await app.click(AGENTS_PILL);
  await app.find({ name: 'Agent map' });
  const map = await app.screenshot({ crops: [{ component: 'claude-input/components/agent-map', name: 'two-failed', of: [DIALOG] }] });
  await app.click({ name: 'Count the beds', within: DIALOG });
  await app.find({ name: 'Open transcript' });
  const card = await app.screenshot({ crops: [{ component: 'claude-input/components/agent-map', name: 'agent-card-failed', of: [TOP_DIALOG] }] });

  // Then
  Screenshots.check({ 'agents-failed': timeline, 'agents-failed-map': map, 'agents-failed-card': card });
});

test("the session's row opens its card over the agent map, with how many subagents are in each state", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);
  await app.click({ pattern: /^0 agents · / });

  // When
  await app.click({ name: 'How many beds are there, and is the rota right?', within: { selector: '[role="dialog"]' } });
  await app.find({ name: '2 finished' });

  // Then
  Screenshots.check({ 'agents-session-card': await app.screenshot({ crops: [{ component: 'claude-input/components/agent-map', name: 'session-card', of: [TOP_DIALOG] }] }) });
});

test("Open transcript shows a subagent's steps, as the conversation draws them", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);
  await app.click({ pattern: /^0 agents · / });
  await app.click({ name: 'Count the beds', within: { selector: '[role="dialog"]' } });

  // When
  await app.click({ name: 'Open transcript' });

  // Then
  Screenshots.check({ 'agents-transcript': await app.screenshot({ crops: [{ component: 'claude-input/components/agent-map', name: 'agent-card-transcript', of: [TOP_DIALOG] }] }) });
});

test("the back arrow on a subagent's card goes back to the agent map", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);
  await app.click({ pattern: /^0 agents · / });
  await app.click({ name: 'Count the beds', within: { selector: '[role="dialog"]' } });

  // When
  await app.click({ name: 'Back' });
  await app.waitUntilGone({ name: 'Open transcript' });

  // Then
  Screenshots.check({ 'agents-map': await app.screenshot() });
});
