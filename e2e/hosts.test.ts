// Containers and hosts, the app's container on this computer or another, and a Linux
// computer where Claude runs directly, which a project's sessions can run on: New
// project's first step, where they run, Add a container or host, from there, which asks
// which kind to add, and Add a container, from its Container tile, with its check before
// it adds one, and the project in it that New project goes on to, New container's steps
// for setting a computer up and pairing with it, a chat in a project in a container, and
// a project in a container the app can't reach, in the sidebar and in its chat; and Add a
// host, from its SSH host tile, which sets a Linux host up and goes on to a project there
// (see ui/src/components/sidebar/components/projects-section/ and the notes in its
// folders). The containers and hosts are mocks (--mock-hosts): the app's check of a
// container, and its pairing with a new one, pass every step at once, and Add a host sets
// up a mock Linux host, a step at a time, as it would a new one, all without docker or ssh;
// and a container or host the app has reached that way connects, while any other stays
// offline. A chat in a container works with the stand-in for claude, as any chat in the
// tests does. Adding containers and hosts is a feature in development, off until it's
// turned on in Settings' In development tab, which the tests that add one turn it on in, as
// a user does (see FeaturesInDevelopment in ui/src/services/features-in-development/).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import type { AppOptions } from './lib/interfaces/AppOptions.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

const MOCK_HOSTS = ['--mock-hosts'];

// Existing container's field, which takes localhost.
const EXISTING_HOST_FIELD = { selector: 'input', name: 'localhost' };

// New project's row that adds a container or a host, and in the step it goes on to, the
// tiles that add a container and an SSH host, each named by its text, from its start.
const ADD_HOST_ROW = { selector: 'button', name: /^Add a container or host/ };
const CONTAINER_TILE = { selector: 'button', name: /^Container The app's container/ };
const SSH_HOST_TILE = { selector: 'button', name: /^SSH host A Linux computer/ };

// Add a host's button once build-box is ready, which goes on to a project there. The host's
// row in the sidebar, under the dialog, says the same.
const LINUX_HOST_READY = { selector: '[role="dialog"] button', name: 'New project on build-box' };

// Add a host's field for the Linux host's address.
const LINUX_HOST_ADDRESS_FIELD = { selector: 'input', name: 'Hostname or IP address' };

// Turns on Containers and hosts in Settings' In development tab, in app, then goes back to
// the chat it opened on.
async function turnOnHosts(app: App) {
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });
  await app.click({ selector: '[role="switch"]', name: 'Containers and hosts' });
  await app.find({ selector: '[role="switch"][aria-checked="true"]', name: 'Containers and hosts' });
  await app.click({ selector: '[data-tab-row]', name: /^Tab 1/ });
  await app.waitUntilGone({ selector: 'button', name: 'In development' });
}

// An app started with the mock containers and hosts, unless options give other args, and
// with options, such as a stand-in for claude, with Containers and hosts turned on.
async function hostsOn(t: TestContext, options: AppOptions = {}) {
  const app = await AppFolders.make(t).startApp({ args: MOCK_HOSTS, ...options });
  await turnOnHosts(app);
  return app;
}

// An app with New project open on Add a container, on its Existing container tab, started
// with the stand-in containers, and with options, such as a stand-in for claude, with
// Containers and hosts turned on.
async function addingHost(t: TestContext, options: AppOptions = {}) {
  const app = await hostsOn(t, options);
  await app.click('New project');
  await app.click(ADD_HOST_ROW);
  await app.click(CONTAINER_TILE);
  await app.find(EXISTING_HOST_FIELD);
  return app;
}

// Sets up the mock Linux host build-box from New project's Add a host, in app, with
// Containers and hosts turned on, up to where it's ready. The mock is a new host, whose
// setup takes about 14 seconds.
async function setUpLinuxHost(app: App) {
  await app.click('New project');
  await app.click(ADD_HOST_ROW);
  await app.click(SSH_HOST_TILE);
  await app.waitForFocus(LINUX_HOST_ADDRESS_FIELD);
  await app.type('build-box');
  await app.click({ selector: 'button', name: 'Connect' });
  await app.find(LINUX_HOST_READY);
}

// Adds the app's container on this computer, localhost, from Add a container, open on
// app's New project, which then goes on to the project in it.
async function addLocalhost(app: App) {
  await app.click(EXISTING_HOST_FIELD);
  await app.type('localhost');
  // The button holds its other states' words too, such as Connecting…, which don't show.
  await app.click({ selector: 'button', name: /^Add container/ });
  await app.find('Its sessions run in the container on localhost, in /workspace.');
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

// The sessions of an app with a Linux host, build-box, where Claude runs as me, and
// nothing on it yet. The app hasn't reached it since it started.
const LINUX_HOST_SESSIONS = {
  tabs: [{ id: 1, title: 'Tab 1' }],
  selectedId: 1,
  nextId: 2,
  projects: [],
  nextProjectId: 1,
  hosts: [{ id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:22 ssh-ed25519 AAAA', linux: { user: 'me', port: 22 } }],
  nextHostId: 2,
};

// The same, but the host was added before Add a host set hosts up, so the app doesn't know
// how to reach it, and it has a project, Site, with the session in it.
const LINUX_HOST_NOT_SET_UP_SESSIONS = {
  ...LINUX_HOST_SESSIONS,
  tabs: [{ id: 1, title: 'Tab 1', projectId: 1 }],
  projects: [{ id: 1, name: 'Site', path: '/home/gardener/site', open: true, hostId: 1 }],
  nextProjectId: 2,
  hosts: [{ id: 1, name: 'build-box', address: 'build-box', linux: { user: 'me', port: 22 } }],
};

// An app started with OFFLINE_HOST_SESSIONS.
async function offlineHost(t: TestContext) {
  const folders = AppFolders.make(t);
  folders.sessions(OFFLINE_HOST_SESSIONS);
  const app = await folders.startApp({ args: MOCK_HOSTS });
  await app.find('build-box is offline');
  return app;
}

test("New project's Add a container or host is greyed out, as Containers and hosts is in development, until it's turned on", { timeout: TIMEOUT }, async (t) => {
  // Given
  // New project asks where a project runs while there's a container to pick.
  const app = await offlineHost(t);

  // When
  await app.click('New project');
  await app.find('In development');

  // Then
  Screenshots.check({ 'hosts-add-in-development': await app.screenshot() });
});

test('New project asks first where the project runs: this computer, a container, or Add a container or host, once Containers and hosts is turned on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await hostsOn(t);

  // When
  await app.click('New project');
  await app.find(ADD_HOST_ROW);

  // Then
  Screenshots.check({ 'hosts-where': await app.screenshot() });
});

test("Add a container or host, on New project's first step, asks which to add: a container or an SSH host", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await hostsOn(t);
  await app.click('New project');

  // When
  await app.click(ADD_HOST_ROW);
  await app.find(CONTAINER_TILE);

  // Then
  Screenshots.check({ 'hosts-kind': await app.screenshot() });
});

test("Container, in Add a container or host, goes on to Add a container's tabs, on Existing container", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await hostsOn(t);
  await app.click('New project');
  await app.click(ADD_HOST_ROW);

  // When
  await app.click(CONTAINER_TILE);
  await app.find(EXISTING_HOST_FIELD);

  // Then
  Screenshots.check({ 'hosts-add': await app.screenshot() });
});

test('SSH host, in Add a container or host, goes on to Add a host once Containers and hosts is turned on, in a copy started as a user starts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await hostsOn(t, { args: [] });
  await app.click('New project');
  await app.click(ADD_HOST_ROW);

  // When
  await app.click(SSH_HOST_TILE);
  await app.find(LINUX_HOST_ADDRESS_FIELD);

  // Then
  // The command holds the app's own key, made afresh in each test's data folder, and a new
  // pairing code.
  Screenshots.check({ 'hosts-ssh-add': await app.screenshot({ mask: [{ selector: 'pre' }] }) });
});

test('Add a host sets the Linux host up, and says what each part of the setup achieved', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await hostsOn(t);

  // When
  await setUpLinuxHost(app);

  // Then
  // How long each chapter took changes from one run to the next.
  Screenshots.check({ 'hosts-ssh-ready': await app.screenshot({ mask: [{ selector: '[role="dialog"] section .tabular-nums' }] }) });
});

test("a host that Add a host has set up goes on to a project there, which asks for its folder's full path", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await hostsOn(t);
  await setUpLinuxHost(app);

  // When
  await app.click(LINUX_HOST_READY);
  await app.find('Its sessions run on build-box, as me, in its folder there.');

  // Then
  Screenshots.check({ 'hosts-ssh-project': await app.screenshot() });
});

test("a project on a host that was never set up says so in its chat, and to add the host again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(LINUX_HOST_NOT_SET_UP_SESSIONS);

  // When
  const app = await folders.startApp({ args: MOCK_HOSTS });
  await app.find("build-box hasn't been set up");

  // Then
  Screenshots.check({ 'hosts-ssh-not-set-up': await app.screenshot() });
});

test('Add a host, given a host the app has already, sets it up and keeps its projects', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(LINUX_HOST_NOT_SET_UP_SESSIONS);
  const app = await folders.startApp({ args: MOCK_HOSTS });
  await turnOnHosts(app);

  // When
  await setUpLinuxHost(app);
  await app.click(LINUX_HOST_READY);
  await app.click({ selector: '[role="dialog"] button', name: 'Cancel' });
  await app.waitUntilGone({ selector: '[role="dialog"]' });

  // Then
  Screenshots.check({ 'hosts-ssh-again': await app.screenshot() });
});

test("New project lists a Linux host as an SSH host, saying Claude can use the whole computer", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(LINUX_HOST_SESSIONS);
  const app = await folders.startApp({ args: MOCK_HOSTS });

  // When
  await app.click('New project');
  await app.find('SSH host · Claude can use the whole computer');

  // Then
  Screenshots.check({ 'hosts-ssh-where': await app.screenshot() });
});

test("New project lists a host that was never set up, but can't run a project there, and says to add it again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(LINUX_HOST_NOT_SET_UP_SESSIONS);
  const app = await folders.startApp({ args: MOCK_HOSTS });

  // When
  await app.click('New project');
  await app.find('SSH host · Add it again, at the same address, to set it up');

  // Then
  Screenshots.check({ 'hosts-ssh-where-not-set-up': await app.screenshot() });
});

test('Add container checks that the app reaches the container, adds it, and goes on to the project in it, which asks only for its name', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await app.click(EXISTING_HOST_FIELD);
  await app.type('localhost');

  // When
  // The button holds its other states' words too, such as Connecting…, which don't show.
  await app.click({ selector: 'button', name: /^Add container/ });
  await app.find('Its sessions run in the container on localhost, in /workspace.');

  // Then
  Screenshots.check({ 'hosts-added': await app.screenshot() });
});

test("Cancel, once Add a container has added a container, leaves the focus on the container's row in the sidebar", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await addLocalhost(app);

  // When
  await app.click({ selector: 'button', name: 'Cancel' });
  // The container's row says New project once the app has reached it.
  await app.waitForFocus({ selector: '[data-host-row] button', name: /localhost/ });

  // Then
  Screenshots.check({ 'hosts-added-row': await app.screenshot() });
});

test("A container's row opens New project in it, with the way back to where the project runs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingHost(t);
  await addLocalhost(app);
  await app.click({ selector: 'button', name: 'Cancel' });

  // When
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

test('Add container waits for the new container its snippet set up, pairs with it, adds it, and goes on to the project in it', { timeout: TIMEOUT }, async (t) => {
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
  await app.find('Its sessions run in the container on build-box, in /workspace.');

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
  // New project goes on to the project in the container, which asks for no folder there,
  // as it works in /workspace.
  await addLocalhost(app);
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
