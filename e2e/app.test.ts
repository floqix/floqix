// Starts the app as a user would the first time, checks that it looks as it does in the
// screenshot kept for this operating system (see lib/screenshots.ts), and closes it as
// its close button would. GitHub runs this on Windows, macOS and Linux (see
// .github/workflows/e2e.yml).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { App } from './lib/app.ts';
import { Screenshots } from './lib/screenshots.ts';

// Each step that waits gives up first, with a message that names it (see lib/app.ts), so
// the test's own time limit is only a backstop.
test('the app starts, looks as it did, and quits when its window closes', { timeout: 300_000 }, async (t) => {
  const app = await App.start();
  t.after(() => app.dispose());
  try {
    const screenshot = await app.screenshot();
    assert.equal(await app.close(), 0, 'The app quit with an error.');
    Screenshots.check('app', screenshot);
  } catch (error) {
    console.log(`The app printed:\n${app.output()}`);
    throw error;
  }
});
