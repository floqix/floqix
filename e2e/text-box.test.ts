// The text box under the chat, as the user picks, drops and pastes files into it, sends
// them with a message, dictates a message instead of typing it, and picks the permission
// mode Claude works in and its effort level, or switches the level with /effort, and its row
// of tools in the narrowest window
// (see app/ui/src/components/claude-input/components/text-box/ and the notes in its folders).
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

// The effort picker in the text box's row of tools.
const EFFORT_PICKER = { selector: 'button', pattern: /^Effort: / };

// The send button, at the end of the text box's row of tools.
const SEND_BUTTON = { selector: 'button', name: 'Send message' };

// The text box, with all it holds and its row of tools.
const TEXT_BOX = { selector: 'form:has([aria-label="Prompt"])' };

// The tiles of the files attached, above the text.
const ATTACHED_FILES = { selector: '[aria-label="Attached files"]', within: TEXT_BOX };

// The first attached file's ✕, which reaches past its tile.
const FIRST_REMOVE = { selector: 'button', pattern: /^Remove /, within: TEXT_BOX };

// The last attached file's ✕, which reaches past its tile.
const LAST_REMOVE = { selector: 'button', pattern: /^Remove /, within: TEXT_BOX, nth: -1 };

// The line over the text that says what dictation needs, or what went wrong.
const DICTATION_NOTE = { selector: 'div[role="alert"], div[role="status"]', within: TEXT_BOX };

// A menu that a picker in the row of tools has open.
const MENU = { selector: '[role="menu"]' };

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
const RUNNING_TESTS = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').lines;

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
  Screenshots.check({ 'text-box-pasted': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/attached-files', name: 'image', of: [ATTACHED_FILES, FIRST_REMOVE] }] }) });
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
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().thinking().reply('The notes are tidy.').lines] });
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
  const switched = new Turn().command('effort', 'low', 'Set effort level to low (this session only): Quick, straightforward implementation with minimal overhead');
  const app = await AppFolders.make(t).startApp({ claude: [new Turn().thinking().reply('The notes are tidy.').lines, switched.lines] });
  await app.send('Tidy the notes');
  await app.find({ name: 'Effort: Max' });

  // When
  await app.send('/effort low');
  await app.find({ name: 'Effort: Low' });

  // Then
  Screenshots.check({ 'text-box-effort-command': await app.screenshot() });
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
