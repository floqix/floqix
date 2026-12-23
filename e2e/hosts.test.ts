// Containers, the app's container on this computer or another, which a project's sessions
// can run in: Add a container, from New project's Machine menu, with its check before it
// adds one, New container's steps for setting a computer up and pairing with it, a chat in
// a project in a container, and a project in a container the app can't reach, in the
// sidebar and in its chat (see ui/src/components/sidebar/components/projects-section/ and
// the notes in its folders). The containers are stand-ins (--mock-hosts): the app's check
// of a container, and its pairing with a new one, pass every step at once, without docker
// or ssh, and a container it has checked or paired with connects, while any other stays
// offline. A chat in a container works with the stand-in for claude, as any chat in the
// tests does. Adding containers is a feature in development, off until it's turned on in
// Settings' In development tab, which the tests that add one turn it on in, as a developer
// does (see FeaturesInDevelopment in ui/src/services/features-in-development/).
import { test, type TestContext } from 'node:test';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { AppOptions } from './lib/interfaces/AppOptions.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

const MOCK_HOSTS = ['--mock-hosts'];

// The stand-in containers, and Settings' In development tab, which a copy run as the tests
// run it shows only when it's asked to.
const MOCK_HOSTS_IN_DEVELOPMENT = [...MOCK_HOSTS, '--in-development'];

// Existing container's field, which takes localhost.
const EXISTING_HOST_FIELD = { selector: 'input', name: 'localhost' };

// An app started with the stand-in containers, and with options, such as a stand-in for
// claude, with Containers turned on in Settings' In development tab, then back on the chat
// it opened on.
async function hostsOn(t: TestContext, options: AppOptions = {}) {
  const app = await AppFolders.make(t).startApp({ ...options, args: MOCK_HOSTS_IN_DEVELOPMENT });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });
  await app.click({ selector: '[role="switch"]', name: 'Containers' });
  await app.find({ selector: '[role="switch"][aria-checked="true"]', name: 'Containers' });
  await app.click({ selector: '[data-tab-row]', name: /^Tab 1/ });
  await app.waitUntilGone({ selector: 'button', name: 'In development' });
  return app;
}

// An app with New project's Add a container popup open, on its Existing container tab,
// started with the stand-in containers, and with options, such as a stand-in for claude,
// with Containers turned on.
async function addingHost(t: TestContext, options: AppOptions = {}) {
  const app = await hostsOn(t, options);
  await app.click('New project');
  await app.click({ selector: 'button', name: /This computer/ });
  await app.click(/^Add a container/);
  await app.find(EXISTING_HOST_FIELD);
  return app;
}

// The sessions of an app with a project, Site, in a container, build-box, which the app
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

test("Add a container…, at the end of New project's Machine menu, is greyed out, as Containers is in development, until it's turned on", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await AppFolders.make(t).startApp({ args: MOCK_HOSTS });
  await app.click('New project');

  // When
  await app.click({ selector: 'button', name: /This computer/ });
  await app.find('In development');

  // Then
  Screenshots.check({ 'hosts-add-in-development': await app.screenshot() });
});

test("Add a container…, at the end of New project's Machine menu, opens Add a container once Containers is turned on", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await hostsOn(t);
  await app.click('New project');
  await app.click({ selector: 'button', name: /This computer/ });

  // When
  await app.click(/^Add a container/);
  await app.find(EXISTING_HOST_FIELD);

  // Then
  Screenshots.check({ 'hosts-add': await app.screenshot() });
});

test('Add container checks that the app reaches the container, then adds it, and its row in the sidebar takes the focus', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click(EXISTING_HOST_FIELD);
  await app.type('localhost');

  // When
  // The button holds its other states' words too, such as Connecting…, which don't show.
  await app.click({ selector: 'button', name: /^Add container/ });
  await app.waitUntilGone('Add a container');
  await app.find({ selector: '[data-host-row] button', name: /localhost/ });

  // Then
  Screenshots.check({ 'hosts-added': await app.screenshot() });
});

test('New project in a container asks only for its name, as its sessions start in /workspace', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click(EXISTING_HOST_FIELD);
  await app.type('localhost');
  await app.click({ selector: 'button', name: /^Add container/ });

  // When
  // The container's row, which takes the focus, says New project once the app has reached
  // it.
  await app.click({ selector: '[data-host-row] button', name: /localhost/ });
  await app.find('Its sessions run in the container on localhost, in /workspace.');

  // Then
  Screenshots.check({ 'hosts-new-project': await app.screenshot() });
});

test('New container walks through setting a computer up, starting with where the app reaches it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);

  // When
  await app.click({ selector: '[role="tab"]', name: 'New container' });
  // A screen reader hears it as step 1.
  await app.find(/Where the app reaches it$/);

  // Then
  Screenshots.check({ 'hosts-new': await app.screenshot() });
});

test('Add container waits for the new container its snippet set up, pairs with it, and adds it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click({ selector: '[role="tab"]', name: 'New container' });
  await app.click('IP address or name');
  await app.type('build-box');
  await app.click({ selector: '[role="radio"]', name: /Linux/ });
  await app.find({ selector: 'pre' });

  // When
  // The button holds its other states' words too, such as Connecting…, which don't show.
  await app.click({ selector: 'button', name: /^Add container/ });
  await app.waitUntilGone('Add a container');
  await app.find({ selector: '[data-host-row] button', name: /build-box/ });

  // Then
  Screenshots.check({ 'hosts-paired': await app.screenshot() });
});

test("picking the computer's system for a new container shows the command that starts the container on it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click({ selector: '[role="tab"]', name: 'New container' });

  // When
  await app.click({ selector: '[role="radio"]', name: /Linux/ });
  await app.find({ selector: 'pre' });

  // Then
  // The command holds the app's own SSH key, which it makes afresh on each new folders.
  Screenshots.check({ 'hosts-snippet': await app.screenshot({ mask: [{ selector: 'pre' }] }) });
});

test("a project in a container the app can't reach shows the container offline, in the sidebar and in its chat", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(OFFLINE_HOST_SESSIONS);

  // When
  const app = await folders.startApp({ args: MOCK_HOSTS });
  await app.find('build-box is offline');

  // Then
  Screenshots.check({ 'hosts-offline': await app.screenshot() });
});

test("Retry tries to reach an offline container again, saying so while it tries, and it stays offline when it doesn't answer", { timeout: TIMEOUT }, async (t) => {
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

test("a message in a chat in a container Add a container has reached gets Claude's reply from there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t, { claude: [new Turn().thinking().reply('The site builds with Vite, into dist/.').lines] });
  await app.click(EXISTING_HOST_FIELD);
  await app.type('localhost');
  await app.click({ selector: 'button', name: /^Add container/ });
  // The container's row, which takes the focus, says New project once the app has reached
  // it. New project asks for no folder there, as the project works in /workspace.
  await app.click({ selector: '[data-host-row] button', name: /localhost/ });
  await app.click('My project');
  await app.type('Site');
  await app.click({ selector: 'button', name: 'Create project' });

  // When
  await app.send('How does the site build?');
  await app.find('The site builds with Vite, into dist/.');

  // Then
  Screenshots.check({ 'hosts-chat-reply': await app.screenshot() });
});

test("a container's menu removes the container, asking first", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offlineHost(t);
  await app.hover({ selector: '[data-host-row]' });
  await app.click('Container actions for build-box');

  // When
  await app.click({ selector: '[role="menuitem"]', name: /^Remove container/ });
  await app.find('Remove build-box?');

  // Then
  Screenshots.check({ 'hosts-remove-asks': await app.screenshot() });
});

test('Remove forgets the container, with its projects and their sessions', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offlineHost(t);
  await app.hover({ selector: '[data-host-row]' });
  await app.click('Container actions for build-box');
  await app.click({ selector: '[role="menuitem"]', name: /^Remove container/ });

  // When
  await app.click({ selector: 'button', name: 'Remove' });
  await app.waitUntilGone(/build-box/);

  // Then
  Screenshots.check({ 'hosts-removed': await app.screenshot() });
});
