// The subagents Claude starts: each on a timeline in the conversation, with its prompt and
// its own calls, the agents pill under the text box, and the agent map it opens, with a
// card for each subagent and its transcript (see ui/src/components/claude-input/
// components/agent-step/, agent-map/ and text-box/).
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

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
    .result('agent-1', [{ type: 'text', text: 'There are 24 raised beds.' }], { details: { totalTokens: 18_400, totalToolUseCount: 2 } })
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

// An app in which Claude has answered with its subagents' work (see AGENTS), and its
// subagent in the background has ended since.
async function agentsDone(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ claude: [AGENTS] });
  await app.send('How many beds are there, and is the rota right?');
  await app.find(/^There are 24 raised beds\. A subagent/);
  await app.waitUntilGone(/^Working in the background/);
  return app;
}

test('a subagent shows on a timeline, with its prompt and its calls, and one in the background says how it ended', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [AGENTS] });

  // When
  await app.send('How many beds are there, and is the rota right?');
  await app.find(/^There are 24 raised beds\. A subagent/);
  await app.waitUntilGone(/^Working in the background/);

  // Then
  Screenshots.check({ 'agents-timeline': await app.screenshot() });
});

test('a subagent at work in the background says what it does, and the agents pill counts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [agents(false)] });

  // When
  await app.send('How many beds are there, and is the rota right?');
  await app.find('Working in the background: Reading rota.md');

  // Then
  Screenshots.check({ 'agents-working': await app.screenshot() });
});

test('the agents pill opens the agent map, with a row for each subagent', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);

  // When
  await app.click({ name: /^0 agents · / });
  await app.find('Agent map');

  // Then
  Screenshots.check({ 'agents-map': await app.screenshot() });
});

test("a subagent's row opens its card over the agent map", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);
  await app.click({ name: /^0 agents · / });

  // When
  await app.click({ name: 'Count the beds', within: { selector: '[role="dialog"]' } });
  await app.find('Open transcript');

  // Then
  Screenshots.check({ 'agents-card': await app.screenshot() });
});

test("Open transcript shows a subagent's steps, as the conversation draws them", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);
  await app.click({ name: /^0 agents · / });
  await app.click({ name: 'Count the beds', within: { selector: '[role="dialog"]' } });

  // When
  await app.click('Open transcript');

  // Then
  Screenshots.check({ 'agents-transcript': await app.screenshot() });
});

test("the back arrow on a subagent's card goes back to the agent map", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await agentsDone(t);
  await app.click({ name: /^0 agents · / });
  await app.click({ name: 'Count the beds', within: { selector: '[role="dialog"]' } });

  // When
  await app.click('Back');
  await app.waitUntilGone('Open transcript');

  // Then
  Screenshots.check({ 'agents-map': await app.screenshot() });
});
