// Containers and hosts, the app's container on the local machine or a remote host, and an
// SSH host, where Claude runs directly, which a project's sessions can run on: New
// project's first step, where they run; Add a container or host, from there, which asks
// which kind to add; Add a container, from its Container tile, which asks where the
// container should run, and then, on one page, gets it running there, connects to it and
// signs Claude in; the project in it that New project goes on to; a chat in a container,
// which signs Claude in when it isn't; a project in a container the app can't reach, in the
// sidebar and in its chat; and Add a host, from the SSH host tile, which sets a host up and
// goes on to a project there (see ui/src/components/sidebar/components/projects-section/
// and the notes in its folders). Docker, the remote host, the host server and the browser
// are mocks (--mock-hosts), and a test can hold back what happens in them, to check what
// the app shows until it does (HeldEvents). Add a host plays a mock setup in every copy of
// the app until the real one is built, so its tests start the app without --mock-hosts, as
// a user does. A chat in a container works with the mock claude, as any chat in the tests
// does. Adding containers and hosts is a feature in development, off until it's turned on
// in Settings' In development tab, which the tests that add one turn it on in, as a user
// does (see FeaturesInDevelopment in ui/src/services/features-in-development/).
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { HeldEvents, type OutsideEvent } from './lib/heldEvents.ts';
import type { AppOptions } from './lib/interfaces/AppOptions.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// New project's row that adds a container or a host; in the step it goes on to, the tiles
// that add a container and an SSH host; and in Add a container, those for where it should
// run. Each is named by its text, from its start.
const ADD_HOST_ROW = { selector: 'button', name: /^Add a container or host/ };
const CONTAINER_TILE = { selector: 'button', name: /^Container The app's container/ };
const SSH_HOST_TILE = { selector: 'button', name: /^SSH host A Linux host/ };
const LOCAL_MACHINE_TILE = { selector: 'button', name: /^Local machine The app starts it/ };
const REMOTE_HOST_TILE = { selector: 'button', name: /^Remote host You run one command/ };

// Add a container's field for a remote host's address, and the command to run there, which
// holds the app's own key and a one-time pairing code, both generated afresh in each
// test.
const ADDRESS_FIELD = { selector: 'input', name: 'Hostname or IP address' };
const COMMAND = { selector: 'code' };

// The buttons that sign Claude in, once they can be pressed.
const SIGN_IN_BUTTON = { selector: 'button:enabled', name: 'Sign in with your browser' };
const USE_CODE_BUTTON = { selector: 'button:enabled', name: 'Use a code instead' };

// Add a host's fields, for where the app reaches the host and the user Claude runs as
// there, and the command to run there. The command shows once the app has generated its
// key, and the dialog grows with it, which moves the fields, so a test waits for it before
// it uses them.
const LINUX_HOST_ADDRESS_FIELD = { selector: 'input', name: 'IP address or name' };
const LINUX_HOST_USER_FIELD = { selector: 'input', name: 'Your user there' };
const LINUX_HOST_COMMAND = { selector: '[role="dialog"] pre' };

// What New project says of a project in the container on the local machine.
const LOCAL_PROJECT = 'Its sessions run in the container on localhost, in /workspace.';

// The turn the mock claude answers with, and its reply.
const REPLY = 'The site builds with Vite, into dist/.';
const TURN = new Turn().thinking().reply(REPLY).lines;

// How a test starts the app: as AppOptions say, with the events of held held back until
// the test has them happen.
type HostOptions = AppOptions & { held?: OutsideEvent[] };

// An app started with mocks of hosts, unless options give other args, and with options,
// such as a mock claude, with Containers and hosts turned on in Settings' In development
// tab, then back on the chat it opened on; and what happens outside it.
async function hostsOn(t: TestContext, { held = [], ...options }: HostOptions = {}) {
  const folders = AppFolders.make(t);
  const events = new HeldEvents(folders, held);
  const app = await folders.startApp({ args: events.args, ...options });
  await app.click({ selector: 'button', name: 'Settings' });
  await app.click({ selector: 'button', name: 'In development' });
  await app.click({ selector: '[role="switch"]', name: 'Containers and hosts' });
  await app.find({ selector: '[role="switch"][aria-checked="true"]', name: 'Containers and hosts' });
  await app.click({ selector: '[data-tab-row]', name: /^Session 1/ });
  await app.waitUntilGone({ selector: 'button', name: 'In development' });
  return { app, events };
}

// The same, with New project open on Add a container, which asks where it should run.
async function addingContainer(t: TestContext, options: HostOptions = {}) {
  const { app, events } = await hostsOn(t, options);
  await app.click('New project');
  await app.click(ADD_HOST_ROW);
  await app.click(CONTAINER_TILE);
  await app.find(REMOTE_HOST_TILE);
  return { app, events };
}

// The same, with the container on the local machine started and added, waiting for Claude
// to be signed in there.
async function localContainer(t: TestContext, options: HostOptions = {}) {
  const { app, events } = await addingContainer(t, options);
  await app.click(LOCAL_MACHINE_TILE);
  await app.find(SIGN_IN_BUTTON);
  return { app, events };
}

// The same for a container on a remote host, build-box, which Add a container has just
// been given the address of.
async function remoteAddress(t: TestContext, options: HostOptions = {}) {
  const { app, events } = await addingContainer(t, options);
  await app.click(REMOTE_HOST_TILE);
  await app.click(ADDRESS_FIELD);
  await app.type('build-box');
  return { app, events };
}

// An app with New project open on Add a host, started without mocks of hosts, as a user
// starts it, with Containers and hosts turned on.
async function addingLinuxHost(t: TestContext) {
  const { app } = await hostsOn(t, { args: [] });
  await app.click('New project');
  await app.click(ADD_HOST_ROW);
  await app.click(SSH_HOST_TILE);
  await app.find(LINUX_HOST_COMMAND);
  return app;
}

// Creates a project, Site, in the container that app's New project has just added.
async function createSite(app: App) {
  await app.find(LOCAL_PROJECT);
  await app.click('My project');
  await app.type('Site');
  await app.click({ selector: 'button', name: 'Create project' });
}

// An app with a message sent in a chat in the container on the local machine, where Claude
// isn't signed in, which the chat asks for, and what happens outside it, with you signing
// in held back.
async function signedOutChat(t: TestContext) {
  const { app, events } = await localContainer(t, { claude: [TURN], held: ['signed-in'] });
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);
  await app.send('How does the site build?');
  await app.find('Sign Claude in on localhost');
  await app.find(SIGN_IN_BUTTON);
  return { app, events };
}

// The sessions of an app with a project, Site, in a container, build-box, which the app
// hasn't reached since it started, as it hasn't, and a session in it, which is open.
const OFFLINE_HOST_SESSIONS = {
  tabs: [{ id: 1, title: 'Session 1', projectId: 1 }],
  selectedId: 1,
  nextId: 2,
  projects: [{ id: 1, name: 'Site', path: '/home/gardener/site', open: true, hostId: 1 }],
  nextProjectId: 2,
  hosts: [{ id: 1, name: 'build-box', address: 'build-box', reach: 'localhost' }],
  nextHostId: 2,
};

// The sessions of an app with an SSH host, build-box, where Claude runs as me, and nothing
// on it yet.
const LINUX_HOST_SESSIONS = {
  tabs: [{ id: 1, title: 'Session 1' }],
  selectedId: 1,
  nextId: 2,
  projects: [],
  nextProjectId: 1,
  hosts: [{ id: 1, name: 'build-box', address: 'build-box', linux: { user: 'me', port: 22 } }],
  nextHostId: 2,
};

// An app started with sessions, and with mocks of hosts.
async function startedWith(t: TestContext, sessions: object) {
  const folders = AppFolders.make(t);
  folders.sessions(sessions);
  return folders.startApp({ args: new HeldEvents(folders, []).args });
}

// An app started with OFFLINE_HOST_SESSIONS.
async function offlineHost(t: TestContext) {
  const app = await startedWith(t, OFFLINE_HOST_SESSIONS);
  await app.find('build-box is offline');
  return app;
}

test("New project's Add a container or host is disabled, as Containers and hosts is in development, until it's turned on", { timeout: TIMEOUT }, async (t) => {
  // Given
  // New project asks where a project runs while there's a container to pick.
  const app = await offlineHost(t);

  // When
  await app.click('New project');
  await app.find('In development');

  // Then
  Screenshots.check({ 'hosts-add-in-development': await app.screenshot() });
});

test('New project asks first where the project runs: the local machine, a container, or Add a container or host, once Containers and hosts is turned on', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);

  // When
  await app.click('New project');
  await app.find(ADD_HOST_ROW);

  // Then
  Screenshots.check({ 'hosts-where': await app.screenshot() });
});

test("Add a container or host, on New project's first step, asks which to add: a container or an SSH host", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await app.click('New project');

  // When
  await app.click(ADD_HOST_ROW);
  await app.find(CONTAINER_TILE);

  // Then
  Screenshots.check({ 'hosts-kind': await app.screenshot() });
});

test('Container, in Add a container or host, asks where the container should run: on the local machine or a remote host', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await app.click('New project');
  await app.click(ADD_HOST_ROW);

  // When
  await app.click(CONTAINER_TILE);
  await app.find(LOCAL_MACHINE_TILE);

  // Then
  Screenshots.check({ 'hosts-place': await app.screenshot() });
});

test("on the local machine, Add a container says when Docker isn't running, and what to do about it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t, { held: ['docker-running'] });

  // When
  await app.click(LOCAL_MACHINE_TILE);
  await app.find("Docker isn't running");

  // Then
  Screenshots.check({ 'hosts-docker-stopped': await app.screenshot() });
});

test("on the local machine, Add a container downloads the container's image by itself, saying how much of it has come", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t, { held: ['downloaded'] });

  // When
  await app.click(LOCAL_MACHINE_TILE);
  await app.find('197 of 296 MB');

  // Then
  Screenshots.check({ 'hosts-downloading': await app.screenshot() });
});

test('Add a container goes on to signing Claude in by itself, once the container runs and the app has connected to it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t);

  // When
  await app.click(LOCAL_MACHINE_TILE);
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-sign-in': await app.screenshot() });
});

test("Sign in with your browser opens Claude's page, and waits for you to sign in there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t, { held: ['signed-in'] });

  // When
  await app.click(SIGN_IN_BUTTON);
  await app.find({ selector: 'button', name: 'Open the page again' });

  // Then
  Screenshots.check({ 'hosts-signing-in': await app.screenshot() });
});

test("Add a container ticks its last step off by itself, once you've signed in on Claude's page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await localContainer(t, { held: ['signed-in'] });
  await app.click(SIGN_IN_BUTTON);
  await app.find({ selector: 'button', name: 'Open the page again' });

  // When
  events.happen('signed-in');
  await app.find('Claude is signed in as you@example.com.');

  // Then
  Screenshots.check({ 'hosts-signed-in': await app.screenshot() });
});

test("Use a code instead asks for the code that Claude's page shows", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);

  // When
  await app.click(USE_CODE_BUTTON);
  await app.find({ selector: 'input', name: 'Paste the code' });

  // Then
  Screenshots.check({ 'hosts-code': await app.screenshot() });
});

test("a code that Claude doesn't accept says why, with both ways to sign in again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);
  await app.click(USE_CODE_BUTTON);

  // When
  await app.click({ selector: 'input', name: 'Paste the code' });
  await app.type('wrong#code');
  await app.press('Enter');
  await app.find(/That code wasn't accepted/);
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-code-rejected': await app.screenshot() });
});

test('New project on the container goes on to the project in it, which asks only for its name', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);
  await app.click(SIGN_IN_BUTTON);

  // When
  // The container's row in the sidebar says New project on localhost too, under the
  // dialog.
  await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on localhost' });
  await app.find(LOCAL_PROJECT);

  // Then
  Screenshots.check({ 'hosts-added': await app.screenshot() });
});

test("closing New project, once Add a container has added a container, leaves the focus on the container's row in the sidebar", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);

  // When
  await app.press('Escape');
  // The container's row says New project once the app has reached it.
  await app.waitForFocus({ selector: '[data-host-row] button', name: /localhost/ });

  // Then
  Screenshots.check({ 'hosts-added-row': await app.screenshot() });
});

test("a container's row opens New project in it, with the way back to where the project runs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);
  await app.press('Escape');

  // When
  await app.click({ selector: '[data-host-row] button', name: /localhost/ });
  await app.find(LOCAL_PROJECT);

  // Then
  Screenshots.check({ 'hosts-new-project': await app.screenshot() });
});

test("on a remote host, Add a container asks for the host's address, and gives the command to run there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t);

  // When
  await app.click(REMOTE_HOST_TILE);
  await app.find(ADDRESS_FIELD);
  await app.find({ ...COMMAND, name: /docker run/ });

  // Then
  Screenshots.check({ 'hosts-remote': await app.screenshot({ mask: [COMMAND] }) });
});

test('Add a container looks for a remote host as soon as it has its address, and waits for the container there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t, { held: ['container-up'] });
  await app.click(REMOTE_HOST_TILE);

  // When
  await app.click(ADDRESS_FIELD);
  await app.type('build-box');
  await app.find('Found');

  // Then
  Screenshots.check({ 'hosts-remote-waiting': await app.screenshot({ mask: [COMMAND] }) });
});

test('Add a container connects to the container on a remote host by itself, once the command has run there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await remoteAddress(t, { held: ['container-up'] });
  await app.find('Found');

  // When
  events.happen('container-up');
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-remote-connected': await app.screenshot({ mask: [COMMAND] }) });
});

test('SSH host, in Add a container or host, goes on to Add a host once Containers and hosts is turned on, in a copy started as a user starts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t, { args: [] });
  await app.click('New project');
  await app.click(ADD_HOST_ROW);

  // When
  await app.click(SSH_HOST_TILE);
  await app.find(LINUX_HOST_COMMAND);

  // Then
  // The command holds the app's own key, generated afresh in each test's data folder, and a
  // new pairing code.
  Screenshots.check({ 'hosts-ssh-add': await app.screenshot({ mask: [LINUX_HOST_COMMAND] }) });
});

test("Add a host sets the host up, adds it, and goes on to a project there, which asks for its folder's absolute path", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await addingLinuxHost(t);
  await app.click(LINUX_HOST_ADDRESS_FIELD);
  await app.type('build-box');
  await app.click(LINUX_HOST_USER_FIELD);
  await app.type('me');
  await app.click({ selector: 'button', name: 'Connect' });

  // When
  // The mock plays a new host's setup, which takes about 18 seconds. The host's row in the
  // sidebar, added once the app has reached it, says New project on build-box too, under
  // the dialog.
  await app.click({ selector: '[role="dialog"] button', name: 'New project on build-box' });
  await app.find('Its sessions run on build-box, as me, in its folder there.');

  // Then
  Screenshots.check({ 'hosts-ssh-project': await app.screenshot() });
});

test('New project lists an SSH host as one, saying Claude can use the whole host', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await startedWith(t, LINUX_HOST_SESSIONS);

  // When
  await app.click('New project');
  await app.find('SSH host · Claude can use the whole host');

  // Then
  Screenshots.check({ 'hosts-ssh-where': await app.screenshot() });
});

test("a project in a container the app can't reach shows the container offline, in the sidebar and in its chat", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(OFFLINE_HOST_SESSIONS);

  // When
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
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

test("a message in a chat in a container where Claude is signed in gets Claude's reply from there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t, { claude: [TURN] });
  await app.click(SIGN_IN_BUTTON);
  await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on localhost' });
  // New project goes on to the project in the container, which asks for no folder there,
  // as it works in /workspace.
  await createSite(app);

  // When
  await app.send('How does the site build?');
  await app.find(REPLY);

  // Then
  Screenshots.check({ 'hosts-chat-reply': await app.screenshot() });
});

test("a message in a chat in a container where Claude isn't signed in ends in a card that signs it in there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t, { claude: [TURN], held: ['signed-in'] });
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);

  // When
  await app.send('How does the site build?');
  await app.find('Sign Claude in on localhost');
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-chat-sign-in': await app.screenshot() });
});

test("the message goes again by itself, once you've signed Claude in from the chat's card", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await signedOutChat(t);
  await app.click(SIGN_IN_BUTTON);
  await app.find({ selector: 'button', name: 'Open the page again' });

  // When
  events.happen('signed-in');
  await app.find(REPLY);

  // Then
  Screenshots.check({ 'hosts-chat-signed-in': await app.screenshot() });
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
