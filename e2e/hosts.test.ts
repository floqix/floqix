// Hosts, the other computers a project's sessions can run on: Add a host, from New
// project's Machine menu, with its check before it adds one, New host's steps for setting
// a computer up and pairing with it, and a project on a host the app can't reach, in the
// sidebar and in its chat (see ui/src/components/sidebar/components/projects-section/ and
// the notes in its folders). The app's check of a host, and its pairing with a new one,
// pass every step at once (--mock-hosts), without docker or ssh.
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/appFolders.ts';
import { Screenshots } from './lib/screenshots.ts';

const TIMEOUT = 300_000;

const MOCK_HOSTS = ['--mock-hosts'];

// Existing host's field, which takes localhost.
const EXISTING_HOST_FIELD = { selector: 'input', name: 'localhost' };

// An app with New project's Add a host popup open, on its Existing host tab.
async function addingHost(t: TestContext) {
  const app = await AppFolders.make(t).startApp({ args: MOCK_HOSTS });
  await app.click('New project');
  await app.click({ selector: 'button', name: /This computer/ });
  await app.click(/^Add a host/);
  await app.find(EXISTING_HOST_FIELD);
  return app;
}

// The sessions of an app with a project, Site, on a host, build-box, which the app
// hasn't reached since it started, as it hasn't, and a session in it, which is open.
const OFFLINE_HOST_SESSIONS = {
  tabs: [{ id: 1, title: 'Tab 1', projectId: 1 }],
  selectedId: 1,
  nextId: 2,
  projects: [{ id: 1, name: 'Site', path: '/home/gardener/site', open: true, hostId: 1 }],
  nextProjectId: 2,
  hosts: [{ id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' }],
  nextHostId: 2,
};

// An app started with OFFLINE_HOST_SESSIONS.
async function offlineHost(t: TestContext) {
  const folders = AppFolders.make(t);
  folders.sessions(OFFLINE_HOST_SESSIONS);
  const app = await folders.startApp({ args: MOCK_HOSTS });
  await app.find('build-box is offline');
  return app;
}

test("Add a host…, at the end of New project's Machine menu, opens Add a host", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ args: MOCK_HOSTS });
  await app.click('New project');
  await app.click({ selector: 'button', name: /This computer/ });

  // When
  await app.click(/^Add a host/);
  await app.find(EXISTING_HOST_FIELD);

  // Then
  Screenshots.check({ 'hosts-add': await app.screenshot() });
});

test('Add host checks that the app reaches the host, then adds it, and its row in the sidebar takes the focus', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click(EXISTING_HOST_FIELD);
  await app.type('localhost');

  // When
  // The button holds its other states' words too, such as Connecting…, which don't show.
  await app.click({ selector: 'button', name: /^Add host/ });
  await app.waitUntilGone('Add a host');
  await app.find({ selector: '[data-host-row] button', name: /localhost/ });

  // Then
  Screenshots.check({ 'hosts-added': await app.screenshot() });
});

test('New host walks through setting a computer up, starting with where the app reaches it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);

  // When
  await app.click({ selector: '[role="tab"]', name: 'New host' });
  // A screen reader hears it as step 1.
  await app.find(/Where the app reaches it$/);

  // Then
  Screenshots.check({ 'hosts-new': await app.screenshot() });
});

test('Add host waits for the new host its snippet set up, pairs with it, and adds it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click({ selector: '[role="tab"]', name: 'New host' });
  await app.click('IP address or name');
  await app.type('build-box');
  await app.click({ selector: '[role="radio"]', name: /Linux/ });
  await app.find({ selector: 'pre' });

  // When
  // The button holds its other states' words too, such as Connecting…, which don't show.
  await app.click({ selector: 'button', name: /^Add host/ });
  await app.waitUntilGone('Add a host');
  await app.find({ selector: '[data-host-row] button', name: /build-box/ });

  // Then
  Screenshots.check({ 'hosts-paired': await app.screenshot() });
});

test("picking a new host's system shows the command that starts the container on it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click({ selector: '[role="tab"]', name: 'New host' });

  // When
  await app.click({ selector: '[role="radio"]', name: /Linux/ });
  await app.find({ selector: 'pre' });

  // Then
  // The command holds the app's own SSH key, which it makes afresh on each new folders.
  Screenshots.check({ 'hosts-snippet': await app.screenshot({ mask: [{ selector: 'pre' }] }) });
});

test("a project on a host the app can't reach shows the host offline, in the sidebar and in its chat", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(OFFLINE_HOST_SESSIONS);

  // When
  const app = await folders.startApp({ args: MOCK_HOSTS });
  await app.find('build-box is offline');

  // Then
  Screenshots.check({ 'hosts-offline': await app.screenshot() });
});

test('Retry tries to reach an offline host again, which stays offline, as the app reaches a host only through Add a host for now', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offlineHost(t);

  // When
  await app.click({ selector: 'button', name: 'Retry', nth: -1 });
  // It says Connecting while it tries, for a moment.
  await app.find({ selector: 'button', name: 'Connecting', nth: -1 });
  await app.waitUntilGone({ selector: 'button', name: 'Connecting' });

  // Then
  Screenshots.check({ 'hosts-retried': await app.screenshot() });
});

test("a chat in a project on a host Add a host has reached says it can't send there yet", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click(EXISTING_HOST_FIELD);
  await app.type('localhost');
  await app.click({ selector: 'button', name: /^Add host/ });
  // The host's row, which takes the focus, says New project once the app has reached it.
  await app.click({ selector: '[data-host-row] button', name: /localhost/ });
  await app.click('My project');
  await app.type('Site');
  await app.click('/workspace/my-project');
  await app.type('/home/gardener/site');

  // When
  await app.click({ selector: 'button', name: 'Create project' });
  await app.find("The app can't run sessions on localhost yet");

  // Then
  Screenshots.check({ 'hosts-reached-chat': await app.screenshot() });
});

test("a host's menu removes the host, asking first", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offlineHost(t);
  await app.hover({ selector: '[data-host-row]' });
  await app.click('Host actions for build-box');

  // When
  await app.click({ selector: '[role="menuitem"]', name: /^Remove host/ });
  await app.find('Remove build-box?');

  // Then
  Screenshots.check({ 'hosts-remove-asks': await app.screenshot() });
});

test('Remove forgets the host, with its projects and their sessions', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offlineHost(t);
  await app.hover({ selector: '[data-host-row]' });
  await app.click('Host actions for build-box');
  await app.click({ selector: '[role="menuitem"]', name: /^Remove host/ });

  // When
  await app.click({ selector: 'button', name: 'Remove' });
  await app.waitUntilGone(/build-box/);

  // Then
  Screenshots.check({ 'hosts-removed': await app.screenshot() });
});
