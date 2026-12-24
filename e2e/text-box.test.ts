// The text box under the chat, as the user picks, drops and pastes files into it, sends
// them with a message, speaks a message instead of typing it, and picks the permission mode
// Claude works in (see ui/src/components/claude-input/components/text-box/ and the notes in
// its folders).
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';
import { Png } from './lib/png/png.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// What moves in the bar you speak at: the waveform of your voice, and the time.
const VOICE = { selector: '[aria-label="Your voice"] canvas, [aria-label="Your voice"] span' };

// The row at the end of the conversation while Claude works, which never holds still.
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// Claude's turn as it runs the tests, which take a minute.
const RUNNING_TESTS = new Turn().call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' }).wait(60_000).result('bash-1', 'All 12 tests passed.').lines;

// A picture, drawn here so it's the same everywhere: a band of colour, from green on its
// left to blue on its right when ramp is up, or the other way round.
function picture(ramp: 'up' | 'down') {
  const width = 48;
  const height = 32;
  // Each row is the same: a pixel for each column, its colour how far across it is.
  const row = Buffer.concat(
    Array.from({ length: width }, (_, x) => {
      const across = ramp === 'up' ? x / width : 1 - x / width;
      return Buffer.from([40, 200 - Math.round(across * 120), 90 + Math.round(across * 120), 255]);
    }),
  );
  return Png.encode({ width, height, pixels: Buffer.concat(Array.from({ length: height }, () => row)) });
}

// An app, and the files a test attaches in it: a picture, the garden's hose rota and its
// list of beds.
async function withFiles(t: TestContext) {
  const folders = AppFolders.make(t);
  const files = {
    plan: folders.write(['files', 'bed-plan.png'], picture('up')),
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
    await app.click('Add files or skills');
    await app.click('Files');
  });
  await app.find({ name: /rota\.md/ });

  // Then
  Screenshots.check({ 'text-box-picked': await app.screenshot() });
});

test('a file dropped on the text box is attached to the message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, files } = await withFiles(t);

  // When
  await app.dropFiles('Prompt', [files.beds]);
  await app.find({ name: /beds\.csv/ });

  // Then
  Screenshots.check({ 'text-box-dropped': await app.screenshot() });
});

test('a picture pasted into the text box is attached to the message', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);

  // When
  await app.pastePicture('Prompt', 'screenshot.png', picture('down'));
  await app.find({ selector: 'img' });

  // Then
  Screenshots.check({ 'text-box-pasted': await app.screenshot() });
});

test('the files attached go with the message, above it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, files } = await withFiles(t);
  await app.dropFiles('Prompt', [files.plan, files.rota, files.beds]);
  await app.find({ name: /beds\.csv/ });
  await app.click('Prompt');
  await app.type('Here are the plan, the rota and the beds');

  // When
  await app.press('Enter');
  await app.find('I have the plans, the rota and the list of beds.');

  // Then
  Screenshots.check({ 'text-box-sent-files': await app.screenshot() });
});

test("a file's ✕ takes it off the message", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, files } = await withFiles(t);
  await app.dropFiles('Prompt', [files.rota, files.beds]);
  await app.find({ name: /beds\.csv/ });

  // When
  await app.click('Remove rota.md');
  await app.waitUntilGone({ name: /rota\.md/ });

  // Then
  Screenshots.check({ 'text-box-removed': await app.screenshot() });
});

// An app with a stand-in for the speech model, which hears "and the pots" in whatever its
// microphone picks up (see MockSpeech in the text box's lib/), and with the turns of
// claude's stand-in when the test sends a message.
async function withMicrophone(t: TestContext, claude?: TurnLine[][]) {
  return AppFolders.make(t).startApp({ args: ['--mock-speech=and the pots'], claude });
}

// An app with that microphone, in which Claude runs the tests and two messages are queued,
// the first of them open in the text box for an edit.
async function editingQueued(t: TestContext) {
  const app = await withMicrophone(t, [RUNNING_TESTS]);
  await app.send('Check the build');
  await app.find(/^Run the tests/);
  await app.send('Then build it');
  await app.waitUntilStill('Then build it');
  await app.send('And update the docs');
  await app.waitUntilStill('And update the docs');
  await app.click({ name: 'Edit queued message', nth: 0 });
  await app.find('Editing queued message');
  return app;
}

test('the microphone first offers to download the speech model', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click('Speak your prompt');
  await app.find('Download');

  // Then
  Screenshots.check({ 'text-box-speech-model': await app.screenshot() });
});

test("a speech model that can't be downloaded says so, and can be tried again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click('Speak your prompt');

  // When
  await app.click('Download');
  await app.find('Try again');

  // Then
  Screenshots.check({ 'text-box-speech-model-failed': await app.screenshot() });
});

test('while you speak, a bar with your voice in it takes the place of the tools', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withMicrophone(t);

  // When
  await app.click('Speak your prompt');
  await app.find('0:01');

  // Then
  Screenshots.check({ 'text-box-speaking': await app.screenshot({ mask: [VOICE] }) });
});

test("the bar's ✓ puts what you said in the box, at the cursor", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withMicrophone(t);
  await app.click('Prompt');
  await app.type('Water the beds today');
  // Back to before " today".
  for (const _ of ' today') await app.press('ArrowLeft');
  await app.click('Speak your prompt');
  await app.find('0:01');

  // When
  await app.click('Put what you said in the box');
  await app.waitUntilGone('Your voice');

  // Then
  Screenshots.check({ 'text-box-spoken': await app.screenshot() });
});

test('while you speak, no edit of a queued message can begin or end', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await editingQueued(t);

  // When
  await app.click('Speak your prompt');
  await app.find('0:01');

  // Then
  Screenshots.check({ 'text-box-speaking-edit': await app.screenshot({ mask: [VOICE, THINKING_ROW] }) });
});

test('Escape throws away what you said, wherever you are in the chat, and leaves Claude working', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await withMicrophone(t, [RUNNING_TESTS]);
  await app.send('Check the build');
  await app.find(/^Run the tests/);
  await app.click('Speak your prompt');
  await app.find('0:01');
  await app.click({ name: 'Check the build', within: { name: 'Conversation' } });

  // When
  await app.press('Escape');
  await app.waitUntilGone('Your voice');

  // Then
  Screenshots.check({ 'text-box-thrown-away': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test('Escape held down throws away what you said, but neither ends an edit nor stops Claude', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await editingQueued(t);
  await app.click('Speak your prompt');
  await app.find('0:01');

  // When
  await app.hold('Escape');
  await app.waitUntilGone('Your voice');

  // Then
  Screenshots.check({ 'text-box-escape-held': await app.screenshot({ mask: [THINKING_ROW] }) });
});

test("the permission mode picker lists Claude Code's permission modes", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);

  // When
  await app.click('Permission mode: Manual');
  await app.find(/^Bypass Permissions/);

  // Then
  Screenshots.check({ 'text-box-modes': await app.screenshot() });
});

test('picking a permission mode has the chat work in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);
  await app.click('Permission mode: Manual');

  // When
  await app.click({ selector: '[role="menuitemradio"], [role="menuitem"]', name: /^Accept Edits/ });
  await app.find('Permission mode: Accept Edits');

  // Then
  Screenshots.check({ 'text-box-mode-picked': await app.screenshot() });
});

test('a new chat starts in the permission mode last picked', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await withFiles(t);
  await app.click('Permission mode: Manual');
  await app.click({ selector: '[role="menuitemradio"], [role="menuitem"]', name: /^Accept Edits/ });
  await app.send('Tidy the notes');
  await app.find('I have the plans, the rota and the list of beds.');

  // When
  await app.click('New tab');
  await app.find('Tab 2');

  // Then
  Screenshots.check({ 'text-box-mode-kept': await app.screenshot() });
});
