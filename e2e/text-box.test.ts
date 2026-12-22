// The text box under the chat, as the user picks, drops and pastes files into it, sends
// them with a message, and picks the permission mode Claude works in (see
// ui/src/components/claude-input/components/text-box/ and the notes in its folders).
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Png } from './lib/png/png.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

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
