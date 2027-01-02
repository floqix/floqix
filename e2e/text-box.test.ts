// The text box under the chat, as the user picks, drops and pastes files into it, sends
// them with a message, dictates a message instead of typing it, and picks the permission
// mode Claude works in, its model and its effort level, or switches the level with /effort,
// and sets the effort level that new sessions start at; the model and effort level that its
// pickers show, which are those Claude works with; and its row of tools in the narrowest window
// (see app/ui/src/components/claude-input/components/text-box/ and the notes in its folders).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import type { Target } from './lib/app/interfaces/Target.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { Crop } from './lib/interfaces/Crop.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';
import { RampImage } from './lib/rampImage.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The bar that takes the tools' place while you dictate.
const DICTATION_BAR = { selector: '[role="group"][aria-label="Dictation"]' };

// The messages queued over the text box.
const QUEUE = { selector: '.queued-messages' };

// The permission mode picker in the text box's row of tools.
const MODE_PICKER = { selector: 'button', pattern: /^Permission mode: / };

// The model picker in the text box's row of tools.
const MODEL_PICKER = { selector: 'button', pattern: /^Model: / };

// The effort picker in the text box's row of tools.
const EFFORT_PICKER = { selector: 'button', pattern: /^Effort: / };

// The send button, at the end of the text box's row of tools.
const SEND_BUTTON = { selector: 'button', name: 'Send message' };

// The text box, with all it holds and its row of tools.
const TEXT_BOX = { selector: 'form:has([aria-label="Prompt"])' };

// The tiles of the files attached, above the text.
const ATTACHED_FILES = { selector: '[aria-label="Attached files"]', within: TEXT_BOX };

// An attached image's tile.
const IMAGE_TILE = { selector: 'li:has(img)', within: ATTACHED_FILES };

// The first attached file's ✕, which reaches past its tile.
const FIRST_REMOVE = { selector: 'button', pattern: /^Remove /, within: TEXT_BOX };

// The last attached file's ✕, which reaches past its tile.
const LAST_REMOVE = { selector: 'button', pattern: /^Remove /, within: TEXT_BOX, nth: -1 };

// The line over the text that says what dictation needs, or what went wrong.
const DICTATION_NOTE = { selector: 'div[role="alert"], div[role="status"]', within: TEXT_BOX };

// A menu that a picker in the row of tools has open, or that fades out as it closes, and one
// that's open.
const MENU = { selector: '[role="menu"]' };
const OPEN_MENU = { selector: '[role="menu"][data-state="open"]' };

// The row at the foot of the model menu that unfolds the older models.
const MORE_MODELS = { selector: '[role="menuitem"]', name: 'More models' };

// The row at the foot of the effort menu that says the default effort level, and what it
// unfolds.
const DEFAULT_EFFORT = { selector: '[role="menuitem"]', pattern: /^Default for new sessions/ };
const DEFAULT_EFFORT_LEVELS = { selector: '[role="group"][aria-label="Default for new sessions"]' };

// The row of the effort level called name in the effort menu.
function effortRow(name: string) {
  return { selector: '[role="menuitemradio"]', pattern: new RegExp(`^${name}`) };
}

// A crop for the text box's screenshots/ folder, named name, of the box and of what else
// shows with it (see "A component's screenshots" in app/ui/CLAUDE.md).
function textBoxCrop(name: string, ...alongside: Target[]): Crop {
  return { component: 'claude-input/components/text-box', name, of: [TEXT_BOX, ...alongside] };
}

// What moves in the recording bar: the waveform of your voice, and the time.
const RECORDING = { selector: '[aria-label="Dictation"] canvas, [aria-label="Dictation"] span' };

// The row at the end of the conversation while Claude works, which never holds still.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// Claude's turn as it runs the tests, which take a minute.
const RUNNING_TESTS = runningTests(new Turn());

// Claude's turn once it has tidied the notes.
const TIDY = new Turn().thinking().reply('The notes are tidy.').lines;

// Claude's turn as it runs /effort low.
const SWITCHED_TO_LOW = new Turn().command('effort', 'low', 'Set effort level to low (this session only): Quick, straightforward implementation with minimal overhead').lines;

// The effort levels that claude's current models have, low to high.
const LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];

// The models Claude Code offers, as claude describes them: its default, the current ones by
// their aliases, then two older ones, which it marks to be folded away (overflow).
const MODELS = [
  { value: 'default', resolvedModel: 'claude-opus-5-5', displayName: 'Default (recommended)', description: 'Use the default model (currently Opus 5.5)', supportedEffortLevels: LEVELS },
  { value: 'opus', resolvedModel: 'claude-opus-5-5', displayName: 'Opus', description: 'Opus 5.5 · For complex work and everyday tasks', supportedEffortLevels: LEVELS },
  { value: 'fable', resolvedModel: 'claude-fable-5-2', displayName: 'Fable', description: 'Fable 5.2 · For your toughest challenges', supportedEffortLevels: LEVELS },
  { value: 'sonnet', resolvedModel: 'claude-sonnet-5-5', displayName: 'Sonnet', description: 'Sonnet 5.5 · Most efficient for simpler tasks', supportedEffortLevels: LEVELS },
  { value: 'haiku', resolvedModel: 'claude-haiku-5-5', displayName: 'Haiku', description: 'Haiku 5.5 · Fastest for quick answers', supportedEffortLevels: LEVELS },
  { value: 'claude-opus-4-6', resolvedModel: 'claude-opus-4-6', displayName: 'Opus 4.6', description: 'For complex work and everyday tasks', supportedEffortLevels: ['low', 'medium', 'high', 'max'], overflow: true },
  { value: 'claude-haiku-4-5', resolvedModel: 'claude-haiku-4-5-20251001', displayName: 'Haiku 4.5', description: 'Fastest for quick answers', overflow: true },
];

// A turn that leaves all it can in the row under the text box: a usage limit that's nearly
// reached, and a subagent and a command that work on in the background.
const FILLING_THE_ROW = new Turn()
  .usage(91, App.NOW + 2 * 3_600_000)
  .call('agent-1', 'Agent', { description: 'Check the hose rota', prompt: 'Check that the hose rota covers every weekend in May.', run_in_background: true })
  .system('task_started', { task_id: 'task-1', tool_use_id: 'agent-1', is_backgrounded: true, description: 'Check the hose rota' })
  .result('agent-1', 'Async agent launched successfully.')
  .call('bash-1', 'Bash', { command: 'npm run dev', description: 'Start the dev server', run_in_background: true })
  .system('task_started', { task_id: 'b1', tool_use_id: 'bash-1', description: 'Start the dev server', task_type: 'local_bash', is_backgrounded: true })
  .result('bash-1', 'Command running in background with ID: b1.', { details: { backgroundTaskId: 'b1' } })
  .reply('A subagent is checking the rota, and the dev server is starting.').lines;

// The rest of turn, in which Claude runs the tests, which take a minute.
function runningTests(turn: Turn) {
  return turn.call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').lines;
}

// An app, and the files a test attaches in it: an image, the garden's hose rota and its
// list of beds.
async function withFiles(t: TestContext) {
  const folders = AppFolders.make(t);
  const files = {
    plan: folders.writeBytes(['files', 'bed-plan.png'], RampImage.up()),
    rota: folders.write(['files', 'rota.md'], '# Hose rota\n\nSaturdays: beds 1 to 12.\n'),
    beds: folders.write(['files', 'beds.csv'], 'bed,household\n1,Okafor\n2,Lindqvist\n'),
  };
  const app = await folders.startApp({ claude: [new Turn().thinking().reply('I have the plans, the rota and the list of beds.').lines] });
  return { app, files };
}

test("files picked with the + menu's Files show as tiles above the text", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, files } = await withFiles(t);

  // When
  await app.chooseFiles([files.plan, files.rota], async () => {
    await app.click({ name: 'Add files or skills' });
    await app.click({ name: 'Files' });
    // The + gets the focus back once the menu has faded out, long before anyone has picked a file.
    await app.waitForFocus({ name: 'Add files or skills' });
  });
  await app.find({ pattern: /rota\.md/ });

  // Then
  Screenshots.check({ 'text-box-picked': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/attached-files', name: 'image-and-file', of: [ATTACHED_FILES, FIRST_REMOVE, LAST_REMOVE] }, { component: 'claude-input/components/text-box', name: 'send-button-ready', of: [SEND_BUTTON] }, { component: 'common', name: 'remove-button', of: [{ selector: 'button', name: 'Remove rota.md' }] }, textBoxCrop('files-attached')] }) });
});

test('a file dropped on the text box is attached to the message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, files } = await withFiles(t);

  // When
  await app.dropFiles({ name: 'Prompt' }, [files.beds]);
  await app.find({ pattern: /beds\.csv/ });

  // Then
  Screenshots.check({ 'text-box-dropped': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/attached-files', name: 'file', of: [ATTACHED_FILES, FIRST_REMOVE] }] }) });
});

test('an image pasted into the text box is attached to the message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);

  // When
  await app.pasteImage({ name: 'Prompt' }, 'screenshot.png', RampImage.down());
  await app.find({ selector: 'img' });

  // Then
  Screenshots.check({ 'text-box-pasted': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/attached-files', name: 'image', of: [ATTACHED_FILES, FIRST_REMOVE] }, { component: 'common', name: 'image-tile', of: [IMAGE_TILE, FIRST_REMOVE] }] }) });
});

test('the files attached go with the message, above it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, files } = await withFiles(t);
  await app.dropFiles({ name: 'Prompt' }, [files.plan, files.rota, files.beds]);
  await app.find({ pattern: /beds\.csv/ });
  await app.click({ name: 'Prompt' });
  await app.type('Here are the plan, the rota and the beds');

  // When
  await app.press('Enter');
  await app.find({ name: 'I have the plans, the rota and the list of beds.' });

  // Then
  Screenshots.check({ 'text-box-sent-files': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn/components/user-message/components/sent-files', name: 'image-and-files', of: [{ selector: '[aria-label="Attached files"]', within: { selector: '[role="log"]' } }] }, { component: 'claude-input/components/message-list/components/turn/components/user-message', name: 'with-files', of: [{ selector: '[data-turn-start]' }] }] }) });
});

test("a file's ✕ takes it off the message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, files } = await withFiles(t);
  await app.dropFiles({ name: 'Prompt' }, [files.rota, files.beds]);
  await app.find({ pattern: /beds\.csv/ });

  // When
  await app.click({ name: 'Remove rota.md' });
  await app.waitUntilGone({ pattern: /rota\.md/ });

  // Then
  Screenshots.check({ 'text-box-removed': await app.screenshot() });
});

// An app with a mock speech model, which hears "and the pots", or the words given, in
// whatever its microphone picks up (see MockSpeechRecognizer in the text box's lib/), and
// with the turns of the mock claude when the test sends a message.
async function withMicrophone(t: TestContext, claude?: TurnLine[][], words = 'and the pots') {
  return AppFolders.make(t).startApp({ args: [`--mock-speech=${words}`], claude });
}

// An app with that microphone, in which Claude runs the tests and two messages are queued,
// the first of them open in the text box for an edit.
async function editingQueued(t: TestContext) {
  const app = await withMicrophone(t, [RUNNING_TESTS]);
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  await app.send('Then build it');
  await app.waitUntilStill({ name: 'Then build it' });
  await app.send('And update the docs');
  await app.waitUntilStill({ name: 'And update the docs' });
  await app.click({ name: 'Edit queued message', nth: 0 });
  await app.find({ name: 'Editing queued message' });
  return app;
}

test('the microphone first offers to download the speech model', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ name: 'Dictate your prompt' });
  await app.find({ name: 'Download' });

  // Then
  Screenshots.check({ 'text-box-speech-model': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/dictation-note', name: 'speech-model-offered', of: [DICTATION_NOTE] }, textBoxCrop('speech-model-offered')] }) });
});

test("a speech model that can't be downloaded says so, and can be tried again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ name: 'Dictate your prompt' });

  // When
  await app.click({ name: 'Download' });
  await app.find({ name: 'Try again' });

  // Then
  Screenshots.check({ 'text-box-speech-model-failed': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/dictation-note', name: 'speech-model-failed', of: [DICTATION_NOTE] }, textBoxCrop('speech-model-failed')] }) });
});

test('while you dictate, a bar with the waveform of your voice takes the place of the tools', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withMicrophone(t);

  // When
  await app.click({ name: 'Dictate your prompt' });
  await app.find({ name: '0:01' });

  // Then
  Screenshots.check({ 'text-box-dictating': await app.screenshot({ mask: [RECORDING], crops: [{ component: 'claude-input/components/text-box/components/recording-bar', name: 'recording', of: [DICTATION_BAR] }, textBoxCrop('dictating')] }) });
});

test("the bar's ✓ inserts what you said at the cursor", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withMicrophone(t);
  await app.click({ name: 'Prompt' });
  await app.type('Water the beds today');
  // Back to before " today".
  for (const _ of ' today') await app.press('ArrowLeft');
  await app.click({ name: 'Dictate your prompt' });
  await app.find({ name: '0:01' });

  // When
  await app.click({ name: 'Finish dictation' });
  await app.waitUntilGone({ name: 'Dictation' });

  // Then
  Screenshots.check({ 'text-box-dictated': await app.screenshot({ crops: [textBoxCrop('with-text')] }) });
});

test('a dictation in which nothing was said says so, and what to check', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withMicrophone(t, undefined, '');
  await app.click({ name: 'Dictate your prompt' });
  await app.find({ name: '0:01' });

  // When
  await app.click({ name: 'Finish dictation' });
  await app.find({ pattern: /^No speech detected/ });

  // Then
  Screenshots.check({ 'text-box-no-speech': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/dictation-note', name: 'nothing-heard', of: [DICTATION_NOTE] }, textBoxCrop('nothing-heard')] }) });
});

test('while you dictate, no edit of a queued message can begin or end', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await editingQueued(t);

  // When
  await app.click({ name: 'Dictate your prompt' });
  await app.find({ name: '0:01' });

  // Then
  Screenshots.check({ 'text-box-dictating-edit': await app.screenshot({ mask: [RECORDING, THINKING_ROW] }) });
});

test('Escape cancels dictation, wherever you are in the chat, and leaves Claude working', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withMicrophone(t, [RUNNING_TESTS]);
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  await app.click({ name: 'Dictate your prompt' });
  await app.find({ name: '0:01' });
  await app.click({ name: 'Check the build', within: { name: 'Conversation' } });

  // When
  await app.press('Escape');
  await app.waitUntilGone({ name: 'Dictation' });

  // Then
  Screenshots.check({ 'text-box-dictation-cancelled': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('Escape held down cancels dictation, but neither ends an edit nor stops Claude', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await editingQueued(t);
  await app.click({ name: 'Dictate your prompt' });
  await app.find({ name: '0:01' });

  // When
  await app.hold('Escape');
  await app.waitUntilGone({ name: 'Dictation' });

  // Then
  Screenshots.check({ 'text-box-escape-held': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: 'claude-input/components/text-box/components/queued-messages', name: 'editing', of: [QUEUE] }, { component: 'claude-input/components/text-box', name: 'editing-queued-message', of: [{ name: 'Editing queued message' }, { name: 'Cancel edit' }] }] }) });
});

test("the permission mode picker lists Claude Code's permission modes", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);

  // When
  await app.click({ name: 'Permission mode: Manual' });
  await app.find({ pattern: /^Bypass Permissions/ });

  // Then
  Screenshots.check({ 'text-box-modes': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/permission-mode-picker', name: 'modes-open', of: [MODE_PICKER, MENU] }, textBoxCrop('permission-modes-open', MENU)] }) });
});

test('picking a permission mode has the chat work in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);
  await app.click({ name: 'Permission mode: Manual' });

  // When
  await app.click({ selector: '[role="menuitemradio"], [role="menuitem"]', pattern: /^Accept Edits/ });
  await app.find({ name: 'Permission mode: Accept Edits' });

  // Then
  Screenshots.check({ 'text-box-mode-picked': await app.screenshot() });
});

test('a new chat starts in the permission mode last picked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);
  await app.click({ name: 'Permission mode: Manual' });
  await app.click({ selector: '[role="menuitemradio"], [role="menuitem"]', pattern: /^Accept Edits/ });
  await app.send('Tidy the notes');

  // When
  // Before Claude has answered, so the session it answers in is marked unread in every run.
  await app.click({ name: 'New session' });
  await app.find({ pattern: /^Sessions, 1 unread$/ });

  // Then
  Screenshots.check({ 'text-box-mode-kept': await app.screenshot({ crops: [{ component: 'claude-input', name: 'new-chat', of: [{ selector: '[data-chat]' }] }, textBoxCrop('empty')] }) });
});

test('the effort picker lists the effort levels, each with what it is for', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [TIDY] });
  // The picker shows from the first answer on, once claude has said which level it works at.
  await app.send('Tidy the notes');
  await app.find({ name: 'The notes are tidy.' });

  // When
  await app.click({ name: 'Effort: Max' });
  await app.find({ selector: '[role="menuitemradio"]', pattern: /^Max/ });

  // Then
  Screenshots.check({ 'text-box-efforts': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/effort-picker', name: 'levels-open', of: [EFFORT_PICKER, MENU] }, { component: 'claude-input/components/text-box/components/picker-menu', name: 'open', of: [MENU] }, textBoxCrop('effort-levels-open', MENU)] }) });
});

test('/effort typed in the chat switches the effort level, and the effort picker shows the one Claude works at', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [TIDY, SWITCHED_TO_LOW] });
  await app.send('Tidy the notes');
  await app.find({ name: 'Effort: Max' });

  // When
  await app.send('/effort low');
  await app.find({ name: 'Effort: Low' });

  // Then
  Screenshots.check({ 'text-box-effort-command': await app.screenshot() });
});

// Claude Code's settings that give Sonnet at Low.
const SONNET_AT_LOW = { model: 'sonnet', effortLevel: 'low' };

// Has Claude Code's settings in Garden's folder, a project's, be settings.
function settle(folders: AppFolders, settings: object) {
  folders.write(['garden', '.claude', 'settings.json'], JSON.stringify(settings));
}

// An app whose claude offers MODELS and answers with the turns in claude, with a project,
// Garden, whose Claude Code settings are settings, and two new sessions in it, the first of
// them open.
async function settledGarden(t: TestContext, settings: object = SONNET_AT_LOW, claude = [TIDY]) {
  const folders = AppFolders.make(t);
  settle(folders, settings);
  const tabs = [1, 2].map((id) => ({ id, title: `Session ${id}`, projectId: 1 }));
  folders.sessions({ tabs, selectedId: 1, nextId: 3, projects: [{ id: 1, name: 'Garden', path: folders.folder('garden'), open: true }], nextProjectId: 2 });
  const app = await folders.startApp({ claude, models: MODELS });
  return { app, folders };
}

// The same app once Claude has answered in the session that's open, whose text box is then at
// the foot of the panel, in a window high enough for a whole menu to show under the answer.
async function answeredGarden(t: TestContext, settings?: object) {
  const { app } = await settledGarden(t, settings);
  await app.resize(800, 800);
  await app.send('Tidy the notes');
  await app.find({ name: 'The notes are tidy.' });
  return app;
}

test("before its first message, a chat shows the model and effort level that Claude Code's settings give in its project", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await settledGarden(t);

  // When
  await app.find({ name: 'Model: Sonnet 5.5' });
  await app.find({ name: 'Effort: Low' });

  // Then
  Screenshots.check({ 'text-box-project-settings': await app.screenshot() });
});

test("a chat you open shows what Claude Code's settings give in its project now", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, folders } = await settledGarden(t);
  await app.click({ selector: '[data-tab-row]', pattern: /^Session 2/ });
  await app.find({ name: 'Model: Sonnet 5.5' });
  settle(folders, { model: 'fable', effortLevel: 'high' });

  // When
  await app.click({ selector: '[data-tab-row]', pattern: /^Session 1/ });
  await app.find({ name: 'Model: Fable 5.2' });
  await app.find({ name: 'Effort: High' });

  // Then
  Screenshots.check({ 'text-box-settings-changed': await app.screenshot() });
});

test('the model picker lists the models Claude Code offers, with the older ones folded under More models', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredGarden(t);

  // When
  await app.click({ name: 'Model: Sonnet 5.5' });
  await app.find(MORE_MODELS);

  // Then
  Screenshots.check({ 'text-box-models': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/model-picker', name: 'models-open', of: [MODEL_PICKER, MENU] }, textBoxCrop('models-open', MENU), { component: 'claude-input/components/text-box', name: 'picker-fold-folded', of: [MORE_MODELS] }] }) });
});

test('More models unfolds the older models', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredGarden(t);
  await app.click({ name: 'Model: Sonnet 5.5' });

  // When
  await app.click(MORE_MODELS);
  await app.find({ name: 'Haiku 4.5' });

  // Then
  Screenshots.check({ 'text-box-older-models': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/model-picker', name: 'older-models-open', of: [MODEL_PICKER, MENU] }, { component: 'claude-input/components/text-box', name: 'picker-fold-unfolded', of: [MORE_MODELS, { selector: '[role="menuitemradio"]', name: 'Haiku 4.5' }] }] }) });
});

test('an effort level picked in a session overrides the one CLAUDE_CODE_EFFORT_LEVEL sets, which stays the default for new sessions', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredGarden(t, { ...SONNET_AT_LOW, env: { CLAUDE_CODE_EFFORT_LEVEL: 'high' } });

  // When
  await app.click({ name: 'Effort: High' });
  await app.click(effortRow('Medium'));
  await app.send('Tidy them again');
  await app.find({ name: 'The notes are tidy.', nth: 1 });
  await app.click({ name: 'Effort: Medium' });
  await app.find(DEFAULT_EFFORT);

  // Then
  Screenshots.check({ 'text-box-effort-overridden': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/effort-picker', name: 'levels-default-overridden', of: [EFFORT_PICKER, MENU] }, { component: 'claude-input/components/text-box/components/effort-picker', name: 'default-effort-picker-folded', of: [DEFAULT_EFFORT] }] }) });
});

test('/effort overrides the level that CLAUDE_CODE_EFFORT_LEVEL sets too', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await settledGarden(t, { ...SONNET_AT_LOW, env: { CLAUDE_CODE_EFFORT_LEVEL: 'high' } }, [SWITCHED_TO_LOW]);
  await app.find({ name: 'Effort: High' });

  // When
  await app.send('/effort low');
  await app.find({ name: 'Effort: Low' });

  // Then
  Screenshots.check({ 'text-box-effort-command-overrides': await app.screenshot() });
});

test('a click on a picker while its menu fades out opens the menu again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await settledGarden(t);
  await app.click({ name: 'Effort: Low' });
  await app.waitUntilStill(MENU);
  await app.slowAnimations();
  await app.click(effortRow('Medium'));

  // When
  await app.click({ name: 'Effort: Medium' });
  await app.find(OPEN_MENU);

  // Then
  assert.deepEqual(await app.texts({ name: 'Medium', within: { selector: '[aria-checked="true"]', within: OPEN_MENU } }), ['Medium']);
});

test('the default effort level for new sessions unfolds in the effort menu, with the one that Claude Code gives', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredGarden(t);
  await app.click({ name: 'Effort: Low' });

  // When
  await app.click(DEFAULT_EFFORT);
  await app.find({ name: 'Claude Code’s default' });

  // Then
  Screenshots.check({ 'text-box-effort-default': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/effort-picker', name: 'default-effort-picker-unfolded', of: [DEFAULT_EFFORT, DEFAULT_EFFORT_LEVELS] }] }) });
});

test('in a window too low for the whole effort menu, the default effort level stays in sight at its foot, clear of the level the keyboard moves to', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await settledGarden(t);
  await app.resize(App.NARROWEST, 400);
  await app.click({ name: 'Effort: Low' });

  // When
  for (const level of ['Low', 'Medium', 'High', 'Extra high', 'Max']) {
    await app.press('ArrowDown');
    await app.waitForFocus(effortRow(level));
  }

  // Then
  Screenshots.check({ 'text-box-effort-low-window': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box', name: 'picker-fold-over-scrolled-rows', of: [MENU] }] }) });
});

test('a new session starts at the default effort level that is set, and the one it was set in keeps its own', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredGarden(t);
  await app.click({ name: 'Effort: Low' });
  await app.click(DEFAULT_EFFORT);

  // When
  await app.click({ ...effortRow('Extra high'), within: DEFAULT_EFFORT_LEVELS });
  await app.find({ ...DEFAULT_EFFORT, pattern: /Extra high$/ });
  await app.press('Escape');
  const kept = await app.screenshot();
  await app.click({ name: 'New session' });
  await app.find({ name: 'Effort: Extra high' });

  // Then
  Screenshots.check({ 'text-box-effort-kept': kept, 'text-box-effort-new-session': await app.screenshot() });
});

test('a session without a message yet goes by the default effort level as it is set there, and in another', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await settledGarden(t);
  await app.click({ name: 'Effort: Low' });
  await app.click(DEFAULT_EFFORT);

  // When
  await app.click({ ...effortRow('Extra high'), within: DEFAULT_EFFORT_LEVELS });
  await app.find({ ...DEFAULT_EFFORT, pattern: /Extra high$/ });
  await app.press('Escape');
  await app.find({ name: 'Effort: Extra high' });
  await app.click({ selector: '[data-tab-row]', pattern: /^Session 2/ });
  await app.find({ name: 'Effort: Extra high' });

  // Then
  Screenshots.check({ 'text-box-effort-follows-default': await app.screenshot() });
});

test('a new session starts at the effort level that Claude Code gives again, once the default is left to it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredGarden(t);
  await app.click({ name: 'Effort: Low' });
  await app.click(effortRow('Medium'));
  await app.click({ name: 'Effort: Medium' });
  await app.click(DEFAULT_EFFORT);
  await app.click({ ...effortRow('Extra high'), within: DEFAULT_EFFORT_LEVELS });
  await app.find({ ...DEFAULT_EFFORT, pattern: /Extra high$/ });

  // When
  await app.click(effortRow('Claude Code’s default'));
  await app.find({ ...DEFAULT_EFFORT, pattern: /Low$/ });
  await app.press('Escape');
  await app.click({ name: 'New session in Garden' });
  await app.find({ name: 'Effort: Low' });

  // Then
  Screenshots.check({ 'text-box-effort-left-to-claude-code': await app.screenshot() });
});

test('while an organization locks the effort level, the effort picker shows that one alone, and says who sets it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await answeredGarden(t, { ...SONNET_AT_LOW, lockedEffortLevel: 'high' });

  // When
  await app.click({ name: 'Effort: High' });
  await app.find({ name: 'Your organization sets the effort level.' });

  // Then
  Screenshots.check({ 'text-box-effort-locked': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/effort-picker', name: 'levels-locked', of: [EFFORT_PICKER, MENU] }] }) });
});

test('while claude has fallen back to another model for its answer, the model picker shows that one', { timeout: TIMEOUT }, async (t) => {
  // Given
  const fallenBack = runningTests(new Turn().fallBack('claude-opus-5-5', 'claude-sonnet-5-5'));
  const app = await AppFolders.make(t).startApp({ claude: [fallenBack], models: MODELS });
  await app.find({ name: 'Model: Opus 5.5' });

  // When
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });
  await app.find({ name: 'Model: Sonnet 5.5' });

  // Then
  Screenshots.check({ 'text-box-fallen-back': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('in the narrowest window, the row under the text box leaves out words, then wraps when it holds too much for that', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ claude: [FILLING_THE_ROW] });
  await app.send('Check the rota, and start the dev server');
  await app.find({ pattern: /^A subagent is checking the rota/ });
  await app.click({ name: 'Permission mode: Manual' });
  await app.click({ selector: '[role="menuitemradio"], [role="menuitem"]', pattern: /^Accept Edits/ });
  await app.find({ name: 'Permission mode: Accept Edits' });

  // When
  await app.resize(App.NARROWEST, 600);

  // Then
  Screenshots.check({ 'text-box-narrow': await app.screenshot({ crops: [{ component: 'claude-input', name: 'narrowest', of: [{ selector: '[data-chat]' }] }, textBoxCrop('narrowest-row-wrapped')] }) });
});
