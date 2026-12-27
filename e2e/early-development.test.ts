// Early development: the banner that says Floqix is in early development, which an
// installed copy shows the first time it starts, and a copy run from source only when
// started with --early-development-banner, with Report a problem, which opens a new issue
// on GitHub with the app's version and operating system filled in, and its ✕, which hides
// it for good, and which takes two lines in the narrowest window; and Settings' Updates
// tab, which says so too, with a Report a problem of its own (see
// app/ui/src/components/early-development-banner/ and app/ui/src/components/settings-page/).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';

const TIMEOUT = 300_000;

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The banner across the top of the centre panel, by what it says.
const BANNER = { selector: '[role="status"]', pattern: /^Floqix is in early development/ };

// The banner that says Floqix is in early development.
const EARLY_BANNER = { selector: '[role="status"]', pattern: /^Floqix is in early development\./ };

// A copy run from source shows the banner with this, as an installed copy does.
const SHOW_BANNER = ['--early-development-banner'];

// What the banner says.
const BANNER_TEXT = 'Floqix is in early development.';

// The link Report a problem opens, which an app run hidden, as the tests run it, prints in
// its place: a new issue on GitHub, in the form for a problem, with the version of a copy
// run from source, package.json's 0.1.0, and the system, which differs from one machine
// to the next.
const NEW_ISSUE = /Hidden, so not opening https:\/\/github\.com\/floqix\/floqix\/issues\/new\?template=problem\.yml&version=0\.1\.0&system=\S+$/;

test('a banner says Floqix is in early development the first time the app starts, as an installed copy', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);

  // When
  const app = await folders.startApp({ args: SHOW_BANNER });
  await app.find({ name: BANNER_TEXT });

  // Then
  Screenshots.check({ 'early-development-banner': await app.screenshot({ crops: [{ component: '', name: 'centre-panel-early-development-banner', of: [CENTRE_PANEL] }, { component: 'common', name: 'banner', of: [BANNER] }, { component: 'early-development-banner', name: 'shown', of: [EARLY_BANNER] }] }) });
});

test("in the narrowest window, the banner's Report a problem goes under its words", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ args: SHOW_BANNER });
  await app.find({ name: BANNER_TEXT });

  // When
  await app.resize(App.NARROWEST, 600);

  // Then
  Screenshots.check({ 'early-development-banner-narrow': await app.screenshot({ crops: [{ component: 'common', name: 'banner-narrow', of: [BANNER] }, { component: 'early-development-banner', name: 'narrowest', of: [EARLY_BANNER] }] }) });
});

test("the banner's Report a problem opens a new issue on GitHub, with the version and operating system filled in", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ args: SHOW_BANNER });
  await app.find({ name: BANNER_TEXT });

  // When
  await app.click({ selector: 'a', name: 'Report a problem' });
  const line = await app.waitForPrinted(/Hidden, so not opening/);

  // Then
  assert.match(line, NEW_ISSUE);
});

test("the banner's ✕ hides it for good, even when the app starts again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const first = await folders.startApp({ args: SHOW_BANNER });
  await first.click({ selector: 'button', name: 'Close', within: { selector: '[role="status"]', pattern: /early development/ } });
  await first.waitUntilGone({ name: BANNER_TEXT });
  await first.close();

  // When
  const app = await folders.startApp({ args: SHOW_BANNER });

  // Then
  Screenshots.check({ 'early-development-dismissed': await app.screenshot() });
});

test("Settings' Report a problem opens a new issue on GitHub, with the version and operating system filled in", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();
  await app.click({ selector: 'button', name: 'Settings' });
  await app.find({ name: 'Early development' });

  // When
  await app.click({ selector: 'a', name: 'Report a problem' });
  const line = await app.waitForPrinted(/Hidden, so not opening/);

  // Then
  assert.match(line, NEW_ISSUE);
});
