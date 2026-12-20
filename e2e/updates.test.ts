// Updates: Settings' Updates tab, which the sidebar's Settings row opens, with the version
// the app runs and Check now, which looks on GitHub for the latest release; and the
// banner that offers the latest version, with What's new, Update, and its ✕, which hides
// it for good (see ui/src/components/settings-page/ and ui/src/components/update-banner/).
// GitHub's latest release is the stand-ins' (see lib/standIns.cts): RELEASE, or none.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/appFolders.ts';
import { Screenshots } from './lib/screenshots.ts';

const TIMEOUT = 300_000;

// The repository's latest release, as GitHub's API gives it: version 1.2.0, with what
// changed in its notes.
const RELEASE = {
  tag_name: 'v1.2.0',
  html_url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
  published_at: '2026-11-28T16:00:00Z',
  draft: false,
  prerelease: false,
  body: "## What's Changed\n* Fork a session from any reply\n* Install skills in a session from the + menu\n* Show how much of the app the tests run on each system",
};

// A copy run from source looks for the latest release by itself with this, about ten
// seconds after it starts.
const CHECK_UPDATES = ['--check-updates'];

// The time the app last looked, which comes from the clock as the test runs, a few
// seconds after the app's start.
const LAST_CHECKED = { name: /^Last checked/ };

// An app with Settings open, on its Updates tab, with GitHub's latest release release, or
// none.
async function settings(t: TestContext, release?: object) {
  const app = await AppFolders.make(t).startApp({ release });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.find('Check for updates');
  return app;
}

// An app run from source that looks for the latest release by itself, and has found
// RELEASE, which its banner offers, in folders.
async function offered(folders: AppFolders) {
  const app = await folders.startApp({ args: CHECK_UPDATES, release: RELEASE });
  await app.find('Floqix 1.2.0 is available.');
  return app;
}

test("the sidebar's Settings row opens Settings, on its Updates tab, with the version the app runs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ selector: 'button', name: 'Settings' });
  await app.find('Check for updates');

  // Then
  Screenshots.check({ 'updates-settings': await app.screenshot() });
});

test('Check now says the app is up to date while GitHub has no other version', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settings(t, { ...RELEASE, tag_name: 'v0.1.0', html_url: 'https://github.com/floqix/floqix/releases/tag/v0.1.0' });

  // When
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find(/is up to date$/);

  // Then
  Screenshots.check({ 'updates-up-to-date': await app.screenshot({ mask: [LAST_CHECKED] }) });
});

test("Check now finds the latest version, with what it changed, when it isn't the one running", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settings(t, RELEASE);

  // When
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find('Floqix 1.2.0 is available');

  // Then
  Screenshots.check({ 'updates-found': await app.screenshot({ mask: [LAST_CHECKED] }) });
});

test("Check now says it couldn't reach GitHub when GitHub has no latest release to give", { timeout: TIMEOUT }, async (t) => {
  // Given
  // Without a release, GitHub answers that there's none (404), as the stand-ins have it.
  const app = await settings(t);

  // When
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find(/^Couldn't reach GitHub/);

  // Then
  Screenshots.check({ 'updates-failed': await app.screenshot() });
});

test('a banner offers the latest version a little after the app starts, when it looks by itself', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);

  // When
  const app = await offered(folders);

  // Then
  Screenshots.check({ 'updates-banner': await app.screenshot() });
});

test("the banner's What's new lists what the version changed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offered(AppFolders.make(t));

  // When
  await app.click("What's new");
  await app.find('Later');

  // Then
  Screenshots.check({ 'updates-whats-new': await app.screenshot() });
});

test("the banner's Update opens the release on GitHub, to download it there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offered(AppFolders.make(t));

  // When
  await app.click({ selector: 'a', name: 'Update' });
  // An app run hidden, as the tests run it, says what it would open.
  const line = await app.waitForPrinted(/Hidden, so not opening/);

  // Then
  assert.match(line, /Hidden, so not opening https:\/\/github\.com\/floqix\/floqix\/releases\/tag\/v1\.2\.0$/);
});

test("the banner's ✕ hides it, and it stays hidden when the app starts again, though Settings still shows the version", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const first = await offered(folders);
  await first.click({ selector: 'button', name: 'Close', within: { selector: '[role="status"]', name: /is available/ } });
  await first.waitUntilGone('Floqix 1.2.0 is available.');
  await first.close();

  // When
  const app = await folders.startApp({ args: CHECK_UPDATES, release: RELEASE });
  await app.click({ selector: 'button', name: 'Settings' });
  // Once it has looked again.
  await app.find('Floqix 1.2.0 is available');

  // Then
  Screenshots.check({ 'updates-dismissed': await app.screenshot({ mask: [LAST_CHECKED] }) });
});
