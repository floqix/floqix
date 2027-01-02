// An image in a chat, which a click opens large: one sent with a message, one attached to the
// message you're writing and one in Claude's reply, which Enter opens too while it has the
// keyboard focus (see app/ui/src/components/common/dialog/ImageDialog.tsx). Whatever its size, it
// shows whole, but for one so tall that it scrolls. That Escape then leaves Claude working is in
// escape.test.ts, and a task's images are in tasks.test.ts.
import { test } from 'node:test';
import { pathToFileURL } from 'node:url';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { RampImage } from './lib/rampImage.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The dialog that shows an image large, and the image in it.
const DIALOG = { selector: '[role="dialog"]' };
const LARGE_IMAGE = { selector: 'img', within: DIALOG };

// What Claude says of the plan it drew, and the plan in its reply.
const PLAN_DRAWN = 'Here is the plan:';
const PLAN_IN_REPLY = { selector: 'img', name: 'Open The plan of the beds' };

// A plan that has a shape but no size of its own, as an SVG may.
const PLAN_WITHOUT_SIZE =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 200"><rect width="300" height="200" fill="#f4f1e8"/><rect x="20" y="20" width="110" height="160" fill="#cfe3b4"/><rect x="170" y="20" width="110" height="160" fill="#f0cfa0"/><circle cx="150" cy="100" r="12" fill="#4a86b8"/></svg>';

// An app started in folders, in which Claude has answered a message with the plan it drew (plan,
// the image's path).
async function withPlanInReply(folders: AppFolders, plan: string) {
  const reply = `${PLAN_DRAWN}\n\n![The plan of the beds](${pathToFileURL(plan).pathname})`;
  const app = await folders.startApp({ claude: [new Turn().thinking().reply(reply).lines] });
  await app.send('Draw the plan of the beds');
  await app.find({ name: 'Worked for 2s' });
  await app.waitUntilStill(PLAN_IN_REPLY);
  return app;
}

test('clicking an image sent with a message shows it as large as fits', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const photo = folders.writeBytes(['files', 'beds-in-may.png'], RampImage.sized(1600, 1000));
  const app = await folders.startApp({ claude: [new Turn().thinking().reply('Both beds need water.').lines] });
  await app.dropFiles({ name: 'Prompt' }, [photo]);
  await app.send('Do the beds need water?');
  await app.find({ name: 'Worked for 2s' });

  // When
  await app.click({ selector: 'button', name: 'Open beds-in-may.png' });
  await app.find(LARGE_IMAGE);

  // Then
  Screenshots.check({ 'image-sent-large': await app.screenshot({ crops: [{ component: 'common/dialog', name: 'image', of: [DIALOG] }] }) });
});

test('clicking an image attached to a message, too tall to read whole, shows it as wide as fits, and it scrolls', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const page = folders.writeBytes(['files', 'whole-page.png'], RampImage.sized(1000, 3000));
  const app = await folders.startApp();
  await app.dropFiles({ name: 'Prompt' }, [page]);

  // When
  await app.click({ selector: 'button', name: 'Open whole-page.png' });
  await app.find(LARGE_IMAGE);

  // Then
  Screenshots.check({ 'image-attached-large': await app.screenshot({ crops: [{ component: 'common/dialog', name: 'image-scrolling', of: [DIALOG] }] }) });
});

test("clicking an image in Claude's reply shows it as large as fits, though it has no size of its own", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const app = await withPlanInReply(folders, folders.write(['files', 'bed-plan.svg'], PLAN_WITHOUT_SIZE));

  // When
  await app.click(PLAN_IN_REPLY);
  await app.find(LARGE_IMAGE);

  // Then
  Screenshots.check({ 'image-in-reply-large': await app.screenshot() });
});

test("Enter opens the image in Claude's reply that has the focus, and Escape goes back to it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const app = await withPlanInReply(folders, folders.writeBytes(['files', 'bed-plan.png'], RampImage.sized(300, 200)));
  // A click on the text focuses the conversation, where Tab goes to your message's Copy button
  // first, then to the image.
  await app.click({ name: PLAN_DRAWN });
  await app.press('Tab');
  await app.press('Tab');
  await app.waitForFocus(PLAN_IN_REPLY);

  // When
  await app.press('Enter');
  await app.find(LARGE_IMAGE);
  await app.press('Escape');
  await app.waitUntilGone(DIALOG);
  await app.waitForFocus(PLAN_IN_REPLY);

  // Then
  Screenshots.check({ 'image-in-reply-focused': await app.screenshot({ crops: [{ component: 'reply-markdown', name: 'image-focused', of: [PLAN_IN_REPLY] }] }) });
});
