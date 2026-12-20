// A chat with Claude, with a stand-in for claude that calls no model (see AppOptions in
// lib/interfaces/): sending a message and getting the reply, stopping Claude, the queue
// of messages sent while it works, long messages, the conversation's scrollbar, the side
// panel, the permission mode picker and attaching files (see
// ui/src/components/claude-input/ and the notes in its folders).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Computer } from './lib/computer.ts';
import { Png } from './lib/png.ts';
import { Screenshots } from './lib/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// A turn in which Claude answers text at once.
function answering(text: string) {
  return new Turn().thinking().reply(text).lines;
}

// A turn in which Claude runs the tests, which take a minute, long enough for whatever a
// test does while Claude works, then answers.
const RUNNING_TESTS = new Turn()
  .call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' })
  .wait(60_000)
  .result('bash-1', 'All 12 tests passed.')
  .reply('All 12 tests pass.').lines;

// What the conversation's turn under way shows that changes each second, its timer.
const THINKING_TIME = { selector: '.thinking-label ~ .tabular-nums' };

// The line over each of Claude's answers, a fold when it took steps on the way.
const WORKED_FOR = { name: /^Worked for \d+s$/ };

test("a message gets Claude's reply, with the steps it took folded under how long it worked", { timeout: TIMEOUT }, async (t) => {
  const app = await Computer.make(t).startApp({ claude: true });
  await app.send('Sum up notes.txt');
  // The stand-in reads notes.txt, as the row at the end of the conversation says, then
  // sums it up.
  await app.find(/^Read(ing)? notes\.txt$/);
  await app.find(WORKED_FOR);
  assert.match(await app.text(/^The Elm Street community garden/), /twenty-four raised beds/);
  // The session takes its name from the message, and the text box names the model.
  await app.find({ selector: '[data-tab-row]', name: /Sum up notes.txt/ });
  await app.find(/^Opus 5\.5/);
  await app.click({ selector: 'button', name: /^Worked for/ });
  await app.click({ selector: 'button', name: /^Read notes\.txt/ });
  await app.find(/The garden committee meets on the first Saturday/);
  await app.moveMouseAway();
  // How long the stand-in took, which is its own, five seconds or six.
  Screenshots.check({ 'chat-reply': await app.screenshot({ mask: [{ name: /^\d+s$/, within: { selector: 'button', name: /^Worked for/ } }] }) });
  assert.equal(await app.close(), 0);
});

test('Escape stops Claude, and the turn says so, with the call it was making stopped', { timeout: TIMEOUT }, async (t) => {
  const app = await Computer.make(t).startApp({ claude: [RUNNING_TESTS] });
  await app.send('Check the build');
  // The row at the end of the conversation names the command Claude runs.
  await app.find(/^Run the tests/);
  await app.press('Escape');
  await app.find('The agent was interrupted by you');
  await app.click({ selector: 'button', name: /^Worked for/ });
  await app.find(/stopped/i);
  await app.moveMouseAway();
  Screenshots.check({ 'chat-stopped': await app.screenshot() });
  assert.equal(await app.close(), 0);
});

test('messages sent while Claude works wait their turn, to be edited, deleted or moved, and all go once Claude is stopped', { timeout: TIMEOUT }, async (t) => {
  const app = await Computer.make(t).startApp({ claude: [RUNNING_TESTS, answering('The tests pass, the build works and the docs are up to date.')] });
  await app.send('Check the build');
  await app.find(/^Run the tests/);
  for (const message of ['Then build it', 'Then deploy it', 'And update the docs']) await app.send(message);
  await app.find('3 Queued Messages');

  // Editing one puts it in the text box, where Enter keeps the change.
  await app.hover('Then build it');
  await app.click({ name: 'Edit queued message', nth: 0 });
  await app.find('Editing queued message');
  await app.press('End');
  await app.type(' and lint it');
  await app.press('Enter');
  await app.find('Then build it and lint it');
  // Deleting one takes it out of the queue.
  await app.hover('Then deploy it');
  await app.click({ name: 'Delete queued message', nth: 1 });
  await app.gone('Then deploy it');
  // Dragging one by its grip moves it.
  await app.hover('And update the docs');
  await app.drag({ name: 'Drag to reorder queued message', nth: 1 }, { x: 0, y: -40 });
  await app.find('2 Queued Messages');
  await app.moveMouseAway();
  const queued = await app.screenshot({ mask: [THINKING_TIME] });

  // Stopping Claude sends what waits all at once, as one message.
  await app.click('Stop turn');
  await app.find('The agent was interrupted by you');
  await app.find(/The tests pass, the build works/);
  await app.find({ selector: 'p, div', name: /^And update the docs\s+Then build it and lint it$/ });
  await app.moveMouseAway();
  Screenshots.check({ 'chat-queue': queued, 'chat-queue-sent': await app.screenshot() });
  assert.equal(await app.close(), 0);
});

test('a queued message steered into the turn under way is answered right after it', { timeout: TIMEOUT }, async (t) => {
  const working = new Turn().call('read-1', 'Read', { file_path: 'notes.txt' }).wait(4_000).result('read-1', 'Garden notes').reply('The notes are about the garden.').lines;
  const app = await Computer.make(t).startApp({ claude: [working, answering('Twenty-four beds.')] });
  await app.send('Read notes.txt');
  await app.find(/^Read(ing)? notes\.txt$/);
  await app.send('How many beds are there?');
  await app.click('Steer this queued message into the running turn');
  await app.find('Twenty-four beds.');
  await app.waitForCount(WORKED_FOR, 2);
  await app.moveMouseAway();
  Screenshots.check({ 'chat-steered': await app.screenshot() });
  assert.equal(await app.close(), 0);
});

test('a long message folds to ten lines, with Show more', { timeout: TIMEOUT }, async (t) => {
  const app = await Computer.make(t).startApp({ claude: [answering('That is the whole list.')] });
  const lines = Array.from({ length: 16 }, (_, index) => `${index + 1}. Water the bed in row ${index + 1}`);
  await app.click('Prompt');
  await app.type(lines.join('\n'));
  await app.press('Enter');
  await app.find('That is the whole list.');
  // The box the message shows in, which folds.
  const fold = { selector: '.message-fold' };
  const before = await app.find(fold);
  await app.moveMouseAway();
  const folded = await app.screenshot();
  await app.click('Show more');
  await app.find('Show less');
  const after = await app.screenshot().then(() => app.find(fold));
  assert.ok(after.height > before.height + 50, `The message is ${after.height}px tall once it's open, from ${before.height}px folded.`);
  Screenshots.check({ 'chat-folded': folded });
  assert.equal(await app.close(), 0);
});

test("the conversation's scrollbar has a tick for each turn, which shows its message and takes you to it", { timeout: TIMEOUT }, async (t) => {
  const replies = ['The beds are rented by the season.', 'The committee meets monthly.', 'The supper is in September.'];
  const long = (text: string) => new Turn().thinking().reply(`${text}\n\n${'More about it. '.repeat(60)}`).lines;
  const app = await Computer.make(t).startApp({ claude: replies.map(long) });
  for (const [index, message] of ['Who rents the beds?', 'When does the committee meet?', 'When is the supper?'].entries()) {
    await app.send(message);
    await app.waitForCount(WORKED_FOR, index + 1);
  }
  await app.waitForCount({ selector: '[data-turn-index]' }, 3);
  await app.hover({ selector: '[data-turn-index]', nth: 0 });
  await app.find({ name: 'Who rents the beds?', nth: -1 });
  const preview = await app.screenshot();

  // Pressing the first turn's tick takes you to its message, and Jump to latest back.
  await app.click({ selector: '[data-turn-index]', nth: 0 });
  await app.click('Jump to latest');
  await app.gone('Jump to latest');
  await app.moveMouseAway();
  Screenshots.check({ 'chat-scrollbar': preview, 'chat-latest': await app.screenshot() });
  assert.equal(await app.close(), 0);
});

test('the side panel opens from its button and with Ctrl+Shift+B, and resizes from its edge', { timeout: TIMEOUT }, async (t) => {
  const app = await Computer.make(t).startApp();
  // Wide enough for the panel to grow, as it leaves the chat no less than 480px.
  await app.resize(1600, 600);
  // Closed, the panel waits past the chat's right edge, 8px in from the window's, where
  // the chat hides it, and open, it has slid in over the chat's right side.
  const panel = { selector: 'aside', name: 'Side panel' };
  const open = (yes: boolean) =>
    app.until(`the side panel to ${yes ? 'open' : 'close'}`, `document.querySelector('aside[aria-label="Side panel"]').getBoundingClientRect().left ${yes ? '< innerWidth - 100' : '>= innerWidth - 8'}`);
  await app.click('Open side panel');
  await open(true);
  await app.press('b', { ctrl: true, shift: true });
  await open(false);
  await app.press('b', { ctrl: true, shift: true });
  await open(true);
  // The strip along its left edge, the last on the page, after the sidebar's.
  const edge = { selector: '.cursor-col-resize', nth: -1 };
  const before = await app.screenshot().then(() => app.find(panel));
  await app.drag(edge, { x: -80, y: 0 });
  const after = await app.screenshot().then(() => app.find(panel));
  assert.ok(after.width > before.width + 60, `The panel is ${after.width}px wide after the drag, from ${before.width}px.`);
  await app.moveMouseAway();
  const wider = await app.screenshot();
  // A double-click on the edge takes it back to where it started.
  await app.click(edge, { count: 2 });
  const back = await app.screenshot().then(() => app.find(panel));
  assert.equal(back.width, before.width);
  Screenshots.check({ 'chat-side-panel': wider });
  assert.equal(await app.close(), 0);
});

test('the permission mode picker switches the mode Claude works in, which a new chat starts in', { timeout: TIMEOUT }, async (t) => {
  const app = await Computer.make(t).startApp({ claude: [answering('Done.')] });
  await app.click('Permission mode: Manual');
  await app.find({ selector: '[role="menuitemradio"], [role="menuitem"]', name: /Accept Edits/ });
  await app.moveMouseAway();
  const menu = await app.screenshot();
  await app.click({ selector: '[role="menuitemradio"], [role="menuitem"]', name: /Accept Edits/ });
  await app.find('Permission mode: Accept Edits');
  await app.send('Tidy the notes');
  await app.find('Done.');
  await app.click('New tab');
  await app.find('Permission mode: Accept Edits');
  await app.moveMouseAway();
  Screenshots.check({ 'chat-modes': menu, 'chat-mode-kept': await app.screenshot() });
  assert.equal(await app.close(), 0);
});

// A picture, drawn here so it's the same everywhere: a band of colour, from green on its
// left to blue on its right when ramp is up, or the other way round.
function picture(ramp: 'up' | 'down') {
  const width = 48;
  const height = 32;
  const pixels = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const across = ramp === 'up' ? x / width : 1 - x / width;
      pixels.set([40, 200 - Math.round(across * 120), 90 + Math.round(across * 120), 255], (y * width + x) * 4);
    }
  }
  return Png.encode({ width, height, pixels });
}

test('files picked with the + menu, dropped on the box or pasted go with the message', { timeout: TIMEOUT }, async (t) => {
  const computer = Computer.make(t);
  const plan = computer.write(['files', 'bed-plan.png'], picture('up'));
  const rota = computer.write(['files', 'rota.md'], '# Hose rota\n\nSaturdays: beds 1 to 12.\n');
  const beds = computer.write(['files', 'beds.csv'], 'bed,household\n1,Okafor\n2,Lindqvist\n');
  const app = await computer.startApp({ claude: [answering('I have the plans, the rota and the list of beds.')] });

  await app.chooseFiles([plan, rota], async () => {
    await app.click('Add files or skills');
    await app.click('Files');
  });
  await app.find({ name: /bed-plan\.png/ });
  await app.find({ name: /rota\.md/ });
  await app.dropFiles('Prompt', [beds]);
  await app.find({ name: /beds\.csv/ });
  await app.pastePicture('Prompt', 'screenshot.png', picture('down'));
  await app.waitForCount({ selector: 'img' }, 2);
  await app.type('Here are the plans, the rota and the beds');
  await app.moveMouseAway();
  const attached = await app.screenshot();
  await app.press('Enter');
  await app.find('I have the plans, the rota and the list of beds.');
  await app.moveMouseAway();
  Screenshots.check({ 'chat-files': attached, 'chat-files-sent': await app.screenshot() });
  assert.equal(await app.close(), 0);
});
