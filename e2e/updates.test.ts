// Updates: Settings' Updates tab, which the sidebar's Settings row opens, with the
// version the app runs and Check now, which looks on GitHub for the latest release, and
// the recent versions, with Go back to an earlier one; the banner that offers the latest
// version, with What's new, Update, and its ✕, which hides it for good; Settings in the
// narrowest window; and installing a version in place of the one running, through a mock
// of electron-updater, as an installed copy does where its release carries the update
// files that takes (see app/ui/src/components/settings-page/,
// app/ui/src/components/update-banner/ and app/ui/src/components/UpdateButton.tsx). GitHub's
// latest release and its releases are the mock's (see AppInternet, in lib/main-process/lib/):
// RELEASE or the latest of RELEASES, with RELEASES, or none.
import assert from 'node:assert/strict';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { TurnLine } from './lib/interfaces/TurnLine.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The centre panel beside the sidebar, with the chat or the page in its place.
const CENTRE_PANEL = { selector: 'main' };

// The centre panel, with the page or chat in it and any banner over it.
const MAIN = { selector: 'main' };

// The Updates tab's heading and what it does.
const UPDATES_INTRO = { selector: 'section[aria-label="Updates"] > div:first-child' };

// The Updates tab's card: the version, Early development and Check for updates.
const UPDATES_CARD = { selector: 'section[aria-label="Updates"] > .rounded-md' };

// The first row of the Updates tab's card, which says what the version is and offers Update.
const UPDATES_STATUS = { selector: 'section[aria-label="Updates"] > .rounded-md > div', nth: 0 };

// The second row of the Updates tab's card: What's new, while a version is offered.
const UPDATES_WHATS_NEW = { selector: 'section[aria-label="Updates"] > .rounded-md > div', nth: 1 };

// The Updates tab's list of recent versions.
const RECENT_VERSIONS = { selector: 'section', name: 'Recent versions' };

// The dialog open over the page.
const DIALOG = { selector: '[role="dialog"]' };

// The update banner at the top of the centre panel.
const UPDATE_BANNER = { selector: '[role="status"]', pattern: /Floqix 1\.2\.0/ };

// The title bar the page draws on Windows.
const TITLEBAR = { selector: 'header:has([aria-label="Window"])' };

// The title bar's minimize, maximize and close buttons.
const WINDOW_CONTROLS = { selector: '[role="group"][aria-label="Window"]' };

// The repository's latest release, as GitHub's API gives it: version 1.2.0, with what
// changed in its notes, grouped as GitHub groups it, with what's under the hood, which the
// app leaves out.
const RELEASE = {
  tag_name: 'v1.2.0',
  html_url: 'https://github.com/floqix/floqix/releases/tag/v1.2.0',
  published_at: '2026-11-28T16:00:00Z',
  draft: false,
  prerelease: false,
  body: [
    "## What's Changed",
    '### New',
    '* Fork a session from any reply by @someone in https://github.com/floqix/floqix/pull/12',
    '* Install skills in a session from the + menu by @someone in https://github.com/floqix/floqix/pull/13',
    '### Other changes',
    '* Show how much of the app the tests run on each system by @someone in https://github.com/floqix/floqix/pull/14',
    '### Under the hood',
    '* Split the sessions out of the sidebar by @someone in https://github.com/floqix/floqix/pull/15',
    '* Bump electron from 41.1.0 to 41.2.0 in /app/ui by @dependabot[bot] in https://github.com/floqix/floqix/pull/16',
  ].join('\n'),
};

// A release of version as GitHub's API lists it, published at four in the afternoon of
// day, with changes in its notes.
function releaseOf(version: string, day: string, changes: string[]) {
  return {
    tag_name: `v${version}`,
    html_url: `https://github.com/floqix/floqix/releases/tag/v${version}`,
    published_at: `${day}T16:00:00Z`,
    draft: false,
    prerelease: false,
    body: `## What's Changed\n${changes.map((change) => `* ${change}`).join('\n')}`,
  };
}

// The repository's releases, as GitHub's API lists them, newest first, around the clock's
// 1 December 2026 (see App.NOW): the latest, 1.4.0, the day before; 1.3.0, eleven days
// before; 1.2.0, a month before; and 1.1.0, before that. Settings lists 1.4.0, then 1.3.0
// and 1.2.0, the two before it, as only 1.3.0 was released in the last two weeks, and
// never 1.1.0, as the versions before 1.2.0 keep their sessions elsewhere.
const RELEASES = [
  releaseOf('1.4.0', '2026-11-30', ["Keep each chat's queued messages in a file of their own"]),
  releaseOf('1.3.0', '2026-11-20', ['Show the commands Claude runs in the background', 'Give every session the skills that come with the app']),
  releaseOf('1.2.0', '2026-10-30', ['Add a Settings page with an Updates tab']),
  releaseOf('1.1.0', '2026-10-10', ['Show screenshots of changes on screen in a pull request']),
];

// RELEASE carrying, beside its installers, the update files that a copy reads to install
// it in place of the one running, as each release the release workflow makes now does.
const INSTALLABLE = {
  ...RELEASE,
  assets: [{ name: 'floqix-1.2.0-win-x64.exe' }, { name: 'floqix-1.2.0-win-x64.exe.blockmap' }, { name: 'latest.yml' }, { name: 'latest-linux.yml' }],
};

// RELEASES, each carrying the update files, as INSTALLABLE does.
const INSTALLABLE_RELEASES = RELEASES.map((release) => ({ ...release, assets: [{ name: 'latest.yml' }, { name: 'latest-linux.yml' }] }));

// A copy run from source looks for the latest release by itself with this, about ten
// seconds after it starts.
const CHECK_UPDATES = ['--check-updates'];

// A copy run from source installs a version itself with this, as an installed copy does,
// through a mock of electron-updater that downloads a tenth every 300 ms and
// installs nothing; with the second, its downloads stop halfway, as when the connection
// drops (see app/ui/src/lib/app-updates/update-installer/updater/mockUpdater.main.ts).
const MOCK_UPDATER = ['--mock-updater'];
const MOCK_UPDATER_OFFLINE = ['--mock-updater=offline'];

// The row at the end of the conversation while Claude works, which never holds still (see
// queue.test.ts).
const THINKING_ROW = { selector: 'div:has(> span > .thinking-lattice)' };

// The Updates tab's own buttons, not the banner's, which it shows under once the app has
// found a version.
const IN_SETTINGS = { selector: 'section', name: 'Updates' };

// A turn in which Claude runs the tests, which take a minute, long enough for what the
// test does while Claude works, then answers.
const RUNNING_TESTS = new Turn()
  .call('bash-1', 'Bash', { command: 'npm test', description: 'Run the tests' })
  .wait(60_000)
  .result('bash-1', 'All 12 tests passed.')
  .reply('All 12 tests pass.').lines;

// A turn in which Claude starts the dev server in the background, where it runs on, and that
// then ends in an error, as when the API can't be reached.
const DEV_SERVER_THEN_ERROR = new Turn()
  .call('bash-1', 'Bash', { command: 'npm run dev', description: 'Start the dev server', run_in_background: true })
  .system('task_started', { task_id: 'b1', tool_use_id: 'bash-1', description: 'Start the dev server', task_type: 'local_bash', is_backgrounded: true })
  .result('bash-1', 'Command running in background with ID: b1. Output is being written to: /tmp/claude/tasks/b1.output', { details: { backgroundTaskId: 'b1' } })
  .error('API Error: Unable to connect to API (ENOTFOUND)').lines;

// A copy run from source takes itself to run version with this, so it has earlier
// versions to go back to, as no release is older than package.json's 0.1.0.
function runningAs(version: string) {
  return [`--app-version=${version}`];
}

// How tall the page draws for the recent versions to show under the Updates tab's card,
// rather than 600, and for the dialog that asks before going back, centred in the page,
// to sit under the time the app last looked, which the screenshot masks.
const TALL = { width: 800, height: 1240 };

// The time the app last looked, which comes from the clock as the test runs, a few
// seconds after the app's start.
const LAST_CHECKED = { pattern: /^Last checked/ };

// An app with Settings open, on its Updates tab, with GitHub's latest release release, or
// none, started with args, when given.
async function settings(t: TestContext, release?: object, args: string[] = []) {
  const app = await AppFolders.make(t).startApp({ release, args });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.find({ name: 'Check for updates' });
  return app;
}

// An app run from source that installs a version itself (MOCK_UPDATER), with claude's
// turns, when given, whose banner offers INSTALLABLE, which it found by itself, and which
// its Update has downloaded, so the banner offers Restart to update.
async function readyToInstall(t: TestContext, claude?: TurnLine[][]) {
  const app = await AppFolders.make(t).startApp({ args: [...CHECK_UPDATES, ...MOCK_UPDATER], release: INSTALLABLE, claude });
  await app.find({ name: 'Floqix 1.2.0 is available.' });
  await app.click({ selector: 'button', name: 'Update' });
  await app.find({ name: 'Floqix 1.2.0 is ready to install.' });
  return app;
}

// An app run from source that looks for the latest release by itself, and has found
// RELEASE, which its banner offers, in folders.
async function offered(folders: AppFolders) {
  const app = await folders.startApp({ args: CHECK_UPDATES, release: RELEASE });
  await app.find({ name: 'Floqix 1.2.0 is available.' });
  return app;
}

// An app run as version, by default 1.4.0, GitHub's latest of releases, by default
// RELEASES, in folders, drawn TALL, with Settings open on its Updates tab, before it has
// looked for updates.
async function settingsAs(folders: AppFolders, version = '1.4.0', args: string[] = [], releases: object[] = RELEASES) {
  const app = await folders.startApp({ args: [...runningAs(version), ...args], release: releases[0], releases });
  await app.resize(TALL.width, TALL.height);
  await app.click({ selector: 'button', name: 'Settings' });
  await app.find({ name: 'Check for updates' });
  return app;
}

// An app run as 1.4.0, as settingsAs has it, once Check now has found the recent versions.
async function listed(folders: AppFolders) {
  const app = await settingsAs(folders);
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ name: 'Recent versions' });
  return app;
}

test("the sidebar's Settings row opens Settings, on its Updates tab, with the version the app runs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp();

  // When
  await app.click({ selector: 'button', name: 'Settings' });
  await app.find({ name: 'Check for updates' });

  // Then
  Screenshots.check({ 'updates-settings': await app.screenshot({ crops: [{ component: '', name: 'centre-panel-settings', of: [CENTRE_PANEL] }, { component: 'sidebar', name: 'settings-row-selected', of: [{ selector: 'nav button', name: 'Settings' }] }, { component: 'settings-page', name: 'updates-tab', of: [MAIN] }, { component: 'settings-page/components/updates-tab', name: 'not-checked', of: [UPDATES_INTRO, UPDATES_CARD] }, { component: 'window-titlebar', name: 'default', of: [TITLEBAR] }, { component: 'window-titlebar/components/window-controls', name: 'default', of: [WINDOW_CONTROLS] }] }) });
});

test("in the narrowest window, Settings' open tab goes under the list of tabs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settings(t);

  // When
  await app.resize(App.NARROWEST, 600);

  // Then
  Screenshots.check({ 'updates-settings-narrow': await app.screenshot({ crops: [{ component: 'settings-page', name: 'narrowest', of: [MAIN] }] }) });
});

test('Check now says the app is up to date while GitHub has no other version', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settings(t, { ...RELEASE, tag_name: 'v0.1.0', html_url: 'https://github.com/floqix/floqix/releases/tag/v0.1.0' });

  // When
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ pattern: /is up to date$/ });

  // Then
  Screenshots.check({ 'updates-up-to-date': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab', name: 'up-to-date', of: [UPDATES_INTRO, UPDATES_CARD] }] }) });
});

test("Check now finds the latest version, with what it changed, when it isn't the one running", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settings(t, RELEASE);

  // When
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ name: 'Floqix 1.2.0 is available' });

  // Then
  Screenshots.check({ 'updates-found': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab', name: 'update-available', of: [UPDATES_INTRO, UPDATES_STATUS, UPDATES_WHATS_NEW] }] }) });
});

test("Check now says it couldn't reach GitHub when GitHub has no latest release to give", { timeout: TIMEOUT }, async (t) => {
  // Given
  // Without a release, GitHub answers that there's none (404), as the mocks have it.
  const app = await settings(t);

  // When
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ pattern: /^Couldn't reach GitHub/ });

  // Then
  Screenshots.check({ 'updates-failed': await app.screenshot({ crops: [{ component: 'settings-page/components/updates-tab', name: 'check-failed', of: [UPDATES_INTRO, UPDATES_CARD] }] }) });
});

test('a banner offers the latest version a little after the app starts, when it looks by itself', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);

  // When
  const app = await offered(folders);

  // Then
  Screenshots.check({ 'updates-banner': await app.screenshot({ crops: [{ component: '', name: 'centre-panel-update-banner', of: [CENTRE_PANEL] }, { component: 'update-banner', name: 'available', of: [UPDATE_BANNER] }, { component: '', name: 'update-button-link', of: [{ selector: 'a', name: 'Update', within: UPDATE_BANNER }] }] }) });
});

test("the banner's What's new lists what the version changed", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offered(AppFolders.make(t));

  // When
  await app.click({ name: "What's new" });
  await app.find({ name: 'Later' });

  // Then
  Screenshots.check({ 'updates-whats-new': await app.screenshot({ crops: [{ component: 'update-banner', name: 'whats-new-open', of: [DIALOG] }] }) });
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
  await first.click({ selector: 'button', name: 'Close', within: { selector: '[role="status"]', pattern: /is available/ } });
  await first.waitUntilGone({ name: 'Floqix 1.2.0 is available.' });
  await first.close();

  // When
  const app = await folders.startApp({ args: CHECK_UPDATES, release: RELEASE });
  await app.click({ selector: 'button', name: 'Settings' });
  // Once it has looked again.
  await app.find({ name: 'Floqix 1.2.0 is available' });

  // Then
  Screenshots.check({ 'updates-dismissed': await app.screenshot({ mask: [LAST_CHECKED] }) });
});

test('Check now lists the recent versions, with Go back on each one older than the one running', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settingsAs(AppFolders.make(t));

  // When
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ name: 'Recent versions' });

  // Then
  Screenshots.check({ 'updates-versions': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab/components/recent-versions', name: 'listed', of: [RECENT_VERSIONS] }] }) });
});

test('Go back asks first, saying what going back to the earlier version does', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await listed(AppFolders.make(t));

  // When
  // 1.3.0's, the first of the list's.
  await app.click({ selector: 'button', name: 'Go back' });
  await app.find({ name: 'Go back to Floqix 1.3.0?' });

  // Then
  Screenshots.check({ 'updates-go-back': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab/components/recent-versions', name: 'go-back-asks', of: [DIALOG] }] }) });
});

test("Go back opens the earlier version's release on GitHub, to download it there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await listed(AppFolders.make(t));
  await app.click({ selector: 'button', name: 'Go back' });
  await app.find({ name: 'Go back to Floqix 1.3.0?' });

  // When
  await app.click({ selector: 'a', name: 'Go back' });
  // An app run hidden, as the tests run it, says what it would open.
  const line = await app.waitForPrinted(/Hidden, so not opening/);

  // Then
  assert.match(line, /Hidden, so not opening https:\/\/github\.com\/floqix\/floqix\/releases\/tag\/v1\.3\.0$/);
});

test("once you've gone back, the banner doesn't offer the version you left, and the list says it's skipped", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  const first = await listed(folders);
  await first.click({ selector: 'button', name: 'Go back' });
  await first.click({ selector: 'a', name: 'Go back' });
  await first.waitUntilGone({ name: 'Go back to Floqix 1.3.0?' });
  await first.close();

  // When
  // As 1.3.0, once its installer has run, which looks for updates by itself.
  const app = await settingsAs(folders, '1.3.0', CHECK_UPDATES);
  await app.find({ name: 'Skipped' });

  // Then
  Screenshots.check({ 'updates-went-back': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab/components/recent-versions', name: 'skipped', of: [RECENT_VERSIONS] }] }) });
});

test("where the app installs a version itself, the banner's Update downloads it, then offers to restart into it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ args: [...CHECK_UPDATES, ...MOCK_UPDATER], release: INSTALLABLE });
  await app.find({ name: 'Floqix 1.2.0 is available.' });

  // When
  await app.click({ selector: 'button', name: 'Update' });
  await app.find({ name: 'Floqix 1.2.0 is ready to install.' });

  // Then
  Screenshots.check({ 'updates-banner-ready': await app.screenshot({ crops: [{ component: 'update-banner', name: 'ready-to-install', of: [UPDATE_BANNER] }, { component: '', name: 'update-button-restart', of: [{ selector: 'button', name: 'Restart to update', within: UPDATE_BANNER }] }] }) });
});

test('Restart to update installs the version it downloaded, from its release on GitHub, and starts the app again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await readyToInstall(t);

  // When
  await app.click({ selector: 'button', name: 'Restart to update' });
  // The mock of electron-updater says what it would install, rather than quit.
  const line = await app.waitForPrinted(/Mocked updater, so not restarting/);

  // Then
  assert.match(line, /to install Floqix 1\.2\.0 from https:\/\/github\.com\/floqix\/floqix\/releases\/download\/v1\.2\.0$/);
});

test('Restart to update asks first while Claude works in a chat, as restarting stops it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await readyToInstall(t, [RUNNING_TESTS]);
  // Drawn TALL, so that the dialog, centred in the page, sits below the row that thinks,
  // which the screenshot masks.
  await app.resize(TALL.width, TALL.height);
  await app.send('Check the build');
  await app.find({ pattern: /^Run the tests/ });

  // When
  await app.click({ selector: 'button', name: 'Restart to update' });
  await app.find({ name: 'Restart to update?' });

  // Then
  Screenshots.check({ 'updates-restart-asks': await app.screenshot({ mask: [THINKING_ROW], crops: [{ component: '', name: 'update-button-restart-asks', of: [DIALOG] }] }) });
});

test('Restart to update asks first while a command runs on in a chat that stopped on an error, as restarting stops it too', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await readyToInstall(t, [DEV_SERVER_THEN_ERROR]);
  // Drawn TALL, so that the dialog sits below the chat, whose "Worked for" is masked.
  await app.resize(TALL.width, TALL.height);
  await app.send('Start the dev server');
  await app.find({ name: 'Claude ran into a problem' });

  // When
  await app.click({ selector: 'button', name: 'Restart to update' });
  await app.find({ name: 'Restart to update?' });

  // Then
  Screenshots.check({ 'updates-restart-asks-after-an-error': await app.screenshot() });
});

test("where the app installs a version itself, Settings' Update downloads it, then offers Restart to update", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settings(t, INSTALLABLE, MOCK_UPDATER);
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ name: 'Floqix 1.2.0 is available' });

  // When
  await app.click({ selector: 'button', name: 'Update', within: IN_SETTINGS });
  await app.find({ name: 'Floqix 1.2.0 is ready to install' });

  // Then
  Screenshots.check({ 'updates-ready': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab', name: 'ready-to-install', of: [UPDATES_INTRO, UPDATES_STATUS, UPDATES_WHATS_NEW] }] }) });
});

test('a download that fails says so, with Try again, and in Settings a link to download the version from GitHub', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settings(t, INSTALLABLE, MOCK_UPDATER_OFFLINE);
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ name: 'Floqix 1.2.0 is available' });

  // When
  await app.click({ selector: 'button', name: 'Update', within: IN_SETTINGS });
  await app.find({ name: "Couldn't download Floqix 1.2.0" });

  // Then
  Screenshots.check({ 'updates-download-failed': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab', name: 'download-failed', of: [UPDATES_INTRO, UPDATES_STATUS, UPDATES_WHATS_NEW] }, { component: 'update-banner', name: 'download-failed', of: [UPDATE_BANNER] }, { component: '', name: 'update-button-try-again', of: [{ selector: 'button', name: 'Try again', within: IN_SETTINGS }] }] }) });
});

test('where the app installs a version itself, Go back says it downloads the earlier version, to restart into', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await settingsAs(AppFolders.make(t), '1.4.0', MOCK_UPDATER, INSTALLABLE_RELEASES);
  await app.click({ selector: 'button', name: 'Check now' });
  await app.find({ name: 'Recent versions' });

  // When
  // 1.3.0's, the first of the list's.
  await app.click({ selector: 'button', name: 'Go back' });
  await app.find({ name: 'Go back to Floqix 1.3.0?' });

  // Then
  Screenshots.check({ 'updates-go-back-in-place': await app.screenshot({ mask: [LAST_CHECKED], crops: [{ component: 'settings-page/components/updates-tab/components/recent-versions', name: 'go-back-asks-in-place', of: [DIALOG] }] }) });
});
