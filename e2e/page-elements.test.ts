// How the tests find what they point at on the page, by its text or its accessible name (see
// PageElements): only once it shows, and never what's around it in its place. What they click is
// scrolled into view first.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';

const TIMEOUT = 300_000;

// A menu whose fade-in holds at its start for a second, all of it see-through, as on a machine
// that's slow to draw. The text of the box around it is its rows', the first one's first.
const FADING_IN = `
  <style>@keyframes fade-in { from { opacity: 0 } }</style>
  <div style="position: fixed; z-index: 100; top: 100px; left: 100px; background: white">
    <div style="animation: fade-in 150ms 1s backwards">
      <div>Allow for this session</div>
      <div>Always allow</div>
    </div>
  </div>`;

// A dialog whose steps scroll, with the button of the last one out of sight, under the dialog's
// own.
const SCROLLED_AWAY = `
  <div style="position: fixed; z-index: 100; top: 100px; left: 100px; width: 200px; background: white">
    <div style="height: 100px; overflow-y: auto">
      <div style="height: 150px">Create it, then try again.</div>
      <button>Try again</button>
    </div>
    <div style="height: 150px">Back</div>
  </div>`;

test('a row of a menu that starts to fade in is found once it shows, rather than the box around the menu before', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.until('the menu to be on the page', `document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(FADING_IN)}) ?? true`);

  // When
  const { text } = await app.find({ pattern: /^Allow for this session/ });

  // Then
  assert.equal(text, 'Allow for this session');
});

test("a button that's scrolled out of sight in a dialog is scrolled into view to click it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.until('the dialog to be on the page', `document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(SCROLLED_AWAY)}) ?? true`);

  // When
  await app.click({ selector: 'button', name: 'Try again' });
  const { focused } = await app.find({ selector: 'button', name: 'Try again' });

  // Then
  assert.equal(focused, true);
});
