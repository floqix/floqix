// Start the app as a user would the first time: one test checks that it looks as it does
// in the screenshot kept for this operating system (see lib/screenshots.ts), and another
// that it quits when its window closes, as its close button would close it. GitHub runs
// these on Windows, macOS and Linux (see .github/workflows/e2e.yml).
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app.ts';
import { Screenshots } from './lib/screenshots.ts';

// Each step that waits gives up first, with a message that names it (see lib/app.ts), so
// a test's own time limit is only a backstop.
const TIMEOUT = 300_000;

// The app, started as on its first start, for the test t. It's ended when the test ends,
// and if the test failed, what the app printed is printed first.
async function started(t: TestContext) {
  const app = await App.start();
  t.after(() => {
    if (!t.passed) console.log(`The app printed:\n${app.output()}`);
    return app.dispose();
  });
  return app;
}

test('the app starts as on a new computer, looking as it did', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await started(t);

  // When
  const screenshot = await app.screenshot();

  // Then
  Screenshots.check('app', screenshot);
});

test('the app quits, with code 0, when its window closes', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await started(t);

  // When
  // Once its page has drawn and stopped changing, as a user sees it.
  await app.screenshot();
  const code = await app.close();

  // Then
  assert.equal(code, 0, 'The app quit with an error.');
});
