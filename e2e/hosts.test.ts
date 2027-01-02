// Containers and hosts, the app's container on the local machine or a remote host, and an
// SSH host, where Claude runs directly, which a project's sessions can run on: New
// project's first step, where they run; Add a container or host, from there, which asks
// which kind to add; Add a container, from its Container tile, one page which asks for the
// host's address, the local machine's or a remote host's, and under Advanced for a folder of
// the host's to mount in the container, gets the container running there, connects to it,
// installs Claude Code in it and signs Claude in; the project in it that New project goes on
// to; a chat in a container, which installs Claude Code and signs Claude in
// when they aren't yet, and a fork of it; a project in a container the app can't reach, in
// the sidebar and in its chat; Skills in the + menu there, which opens the project's page; and
// Add a host, from the SSH host tile, the same page as Add a container's for a Linux host, and
// the project there that it goes on to (see
// app/ui/src/components/sidebar/components/projects-section/ and the notes in its folders).
// The sidebar's Hosts row opens the Hosts page, which lists the local machine and every
// host, with the sessions on each, and how each is: Healthy; Unhealthy, while something there
// keeps Claude from working; or Offline, while the app can't reach it. Where Reconnect puts
// that right, it goes through the steps that added the host again; and Update to, where a
// host's host server isn't the latest, has it updated. A click on a host opens its own page,
// with everything that's checked of it (see app/ui/src/components/hosts-page/). What each step of
// all this says when it fails is in host-failures.test.ts.
// Docker, the remote host, the host server and the browser are mocks (--mock-hosts), and a
// test can hold back what happens in them, to check what the app shows until it does
// (HeldEvents).
// A chat in a container works with the mock claude, as any chat in the tests does. The tests
// that open the Hosts page start the app with it too, as the local machine's host server is
// then a mock, on which nothing is wrong: the real one would say how the machine that runs the
// tests is.
import assert from 'node:assert/strict';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { HeldEvents } from './lib/held-events/heldEvents.ts';
import type { AppOptions } from './lib/interfaces/AppOptions.ts';
import type { ChatsByTabId } from './lib/interfaces/ChatsByTabId.ts';
import { ClaudeCodeDownloaded } from './lib/held-events/outside-events/claudeCodeDownloaded.ts';
import { CommandRan } from './lib/held-events/outside-events/commandRan.ts';
import { Downloaded } from './lib/held-events/outside-events/downloaded.ts';
import type { OutsideEvent } from './lib/held-events/outside-events/outsideEvent.ts';
import { SignedIn } from './lib/held-events/outside-events/signedIn.ts';
import { Updated } from './lib/held-events/outside-events/updated.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { SetupStepCrops } from './lib/setupStepCrops.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The Advanced settings of a container, in the first step of setting it up, open or collapsed.
const ADVANCED_SECTION = { selector: '[role="dialog"] li div:has(> button[aria-expanded])', pattern: /^Advanced/ };

const CLAUDE_SIGN_IN = { selector: 'div:has(> div[role="status"])', within: { selector: '[role="dialog"]' } };

const COMMAND_BOX = { selector: 'div:has(> div > div > code):has(> p)' };

const DIALOG = { selector: '[role="dialog"]' };

const FOLDER_FIELD = { selector: '[role="dialog"] div:has(> label)', pattern: /^Folder/ };

const HOSTS_HEADER = { selector: 'header', within: { selector: 'section', name: 'Hosts' } };

const HOSTS_TABLE = { selector: 'table', within: { selector: 'section', name: 'Hosts' } };

const HOST_OFFLINE_BANNER = { selector: 'div[role="status"]', pattern: /is offline|hasn't been set up/ };

const HOST_SETUP_STEPS = { selector: '[role="dialog"] div:has(> ol:not(ol ol))' };

const MENU = { selector: '[role="menu"]' };

const PROJECTS_SECTION = { selector: 'section[aria-label="Projects"]' };

const SETUP_STEP_SUMMARY = { selector: 'div:has(> button[aria-expanded])' };

const SIDEBAR = { selector: 'nav[aria-label="Sidebar"]' };

const SIDE_PANEL = { selector: 'aside[aria-label="Side panel"]' };

const STEP_LINE = { selector: 'div:has(> span > svg):has(> div > p)' };

const TEXT_BOX = { selector: 'form:has([aria-label="Prompt"])' };

// New project's row that adds a container or a host, and in the step it goes on to, the
// tiles that add a container and an SSH host. Each is named by its text, from its start.
const ADD_HOST_ROW = { selector: 'button', pattern: /^Add a container or host/ };
const CONTAINER_TILE = { selector: 'button', pattern: /^Container The app's container/ };
const SSH_HOST_TILE = { selector: 'button', pattern: /^SSH host A Linux host/ };

// The field for the host's address in Add a container and in Add a host; and the command to run there, in each, which holds the app's own key and a one-time
// pairing code, both generated afresh in each test.
const ADDRESS_FIELD = { selector: 'input', name: 'Hostname or IP address' };
const COMMAND = { selector: 'code' };

// In Add a container, what opens Advanced, and the field there for the folder to mount; and such
// a folder on a remote host, and one on the local machine, as its own system writes its path.
const ADVANCED = { selector: '[role="dialog"] button', pattern: /^Advanced/ };
const MOUNT_FIELD = { selector: 'input', name: 'Absolute path on the host' };
const REMOTE_FOLDER = '/srv/garden';
const LOCAL_FOLDER = path.join(path.parse(os.tmpdir()).root, 'code', 'garden');

// The buttons that sign Claude in, once they can be pressed.
const SIGN_IN_BUTTON = { selector: 'button:enabled', name: 'Sign in with your browser' };
const USE_CODE_BUTTON = { selector: 'button:enabled', name: 'Use a code instead' };

// The button that installs Claude Code, where it isn't, in a chat's card; what tries again,
// at the step of an install that failed; and why it couldn't be downloaded the last time, in a
// test that has that fail.
const INSTALL_BUTTON = { selector: 'button:enabled', name: 'Install Claude Code' };
const TRY_AGAIN = { selector: 'button:enabled', name: 'Try again' };
const INSTALL_PROBLEM = 'curl: (6) Could not resolve host: downloads.claude.ai';

// The Hosts page's Reconnect on the container on the local machine, and on build-box; and
// what closes its dialog, once Claude is signed in there.
const RECONNECT_LOCALHOST = { selector: 'td button', name: 'Reconnect localhost' };
const RECONNECT_BUILD_BOX = { selector: 'td button', name: 'Reconnect build-box' };
const DONE_BUTTON = { selector: '[role="dialog"] button', name: 'Done' };

// build-box's ⋮, in its row on the Hosts page and on its own page, and Remove host in the menu it
// opens, where it's an SSH host.
const BUILD_BOX_MENU = { selector: 'button', name: 'Actions for build-box' };
const REMOVE_HOST = { selector: '[role="menuitem"]', name: 'Remove host' };

// A mock SSH host whose disk is nearly full, and one whose host server is from before it said
// what each health check found, by their hostnames (see ReachableMockHost.VARIANTS in
// app/ui/src/lib/mock-hosts/reachableMockHost.main.ts).
const FULL_DISK_HOST = 'nightly-full-disk';
const OUTDATED_HOST = 'gpu-before-results';

// The first version of a mock host's host server that updates itself (see
// ReachableMockHost.FIRST_TO_UPDATE_ITSELF in
// app/ui/src/lib/mock-hosts/reachableMockHost.main.ts); and build-box's Update to on the Hosts
// page, and the dialog's Update.
const UPDATES_ITSELF = '1.6.5';
const UPDATE_BUILD_BOX = { selector: 'button', name: 'Update build-box to 1.6.7' };
const UPDATE_BUTTON = { selector: '[role="dialog"] button', name: 'Update' };

// What claude 2.1.357 says in a chat once Anthropic has rejected Claude's sign-in.
const SIGN_IN_REJECTED = 'Failed to authenticate: OAuth session expired and could not be refreshed';

// The arrow before New project's title, which goes back a step.
const BACK_ARROW = { selector: '[role="dialog"] button', name: 'Back' };

// Add a host's button that goes on to a project on build-box, once Claude is signed in there.
// The host's row in the sidebar, under the dialog, says the same.
const LINUX_HOST_READY = { selector: '[role="dialog"] button:enabled', name: 'New project on build-box' };

// What New project says of a project in the container on the local machine.
const LOCAL_PROJECT = 'Its sessions run in the container on localhost, in its folder there.';

// The turn the mock claude answers with, and its reply.
const REPLY = 'The site builds with Vite, into dist/.';
const TURN = new Turn().thinking().reply(REPLY).lines;

// A turn that lasts for as long as a test does, with Claude at work all the while.
const WORKING_TURN = new Turn().thinking().wait(TIMEOUT).reply(REPLY).lines;

// How a test starts the app: as AppOptions say, with the events of held held back until
// the test has them happen, and with each mock host on hostVersion of the host server until
// it's updated, rather than the latest.
type HostOptions = AppOptions & { held?: OutsideEvent[]; hostVersion?: string };

// An app started with mocks of hosts, unless options give other args, and with options,
// such as a mock claude; and what happens outside it.
async function hostsOn(t: TestContext, { held = [], hostVersion, ...options }: HostOptions = {}) {
  const folders = AppFolders.make(t);
  const events = new HeldEvents(folders, held);
  const args = hostVersion ? [...events.args, `--mock-host-version=${hostVersion}`] : events.args;
  const app = await folders.startApp({ args, ...options });
  return { app, events };
}

// The same, with New project open on Add a container, which asks for the host's address, once the
// command to run there shows, which waits for the app to have generated its key.
async function addingContainer(t: TestContext, options: HostOptions = {}) {
  const { app, events } = await hostsOn(t, options);
  await app.click({ name: 'New project' });
  await app.click(ADD_HOST_ROW);
  await app.click(CONTAINER_TILE);
  await app.find({ ...COMMAND, pattern: /docker run/ });
  return { app, events };
}

// Enters address in app's Add a container, as that of the host the container should run on.
async function enterAddress(app: App, address: string) {
  await app.click(ADDRESS_FIELD);
  await app.type(address);
}

// Opens Advanced in app's Add a container, and enters folder as the one to mount.
async function enterFolder(app: App, folder: string) {
  await app.click(ADVANCED);
  await app.click(MOUNT_FIELD);
  await app.type(folder);
}

// The same as addingContainer, with the container on the local machine started and added,
// waiting for Claude to be signed in there.
async function localContainer(t: TestContext, options: HostOptions = {}) {
  const { app, events } = await addingContainer(t, options);
  await enterAddress(app, 'localhost');
  await app.find(SIGN_IN_BUTTON);
  return { app, events };
}

// The same for a container on a remote host, build-box, which Add a container has just
// been given the address of.
async function remoteAddress(t: TestContext, options: HostOptions = {}) {
  const { app, events } = await addingContainer(t, options);
  await enterAddress(app, 'build-box');
  return { app, events };
}

// Gives New project's Add a host, in app, the
// address of a mock Linux host, once the command shows, which waits for the app to have
// generated its key: until then, Copy is disabled.
async function enterLinuxHost(app: App, address: string) {
  await app.click({ name: 'New project' });
  await app.click(ADD_HOST_ROW);
  await app.click(SSH_HOST_TILE);
  await app.find({ ...COMMAND, pattern: /sudo sh/ });
  await enterAddress(app, address);
}

// Sets up the mock Linux host at address, up to where it waits for Claude to be signed in
// there. The app's command has run there already, unless a test holds that back, so it connects
// at once.
async function setUpLinuxHost(app: App, address = 'build-box') {
  await enterLinuxHost(app, address);
  await app.find(SIGN_IN_BUTTON);
}

// Leaves New project, in app, once it has added a container or a host, without signing Claude in
// there, nor a project there.
async function skipSignIn(app: App) {
  await app.click({ selector: 'button', name: 'Sign in later' });
  await app.click({ selector: '[role="dialog"] button', name: 'Cancel' });
}

// Creates a project, Site, in the container that app's New project has just added, and opens the
// session it comes with, from the project's page.
async function createSite(app: App) {
  await app.find({ name: LOCAL_PROJECT });
  await nameSite(app);
}

// Names the project that app's New project is on Site, creates it, and opens the session it comes
// with, from its page.
async function nameSite(app: App) {
  await app.click({ name: 'My project' });
  await app.type('Site');
  await app.click({ selector: 'button', name: 'Create project' });
  await app.click({ selector: 'main button', name: 'New session' });
}

// An app with a project, Site, in the container on the local machine, where Claude is
// signed in, and a new session in it, which is open, started with options.
async function signedInSession(t: TestContext, options: HostOptions = {}) {
  const { app } = await localContainer(t, { claude: [TURN], ...options });
  await app.click(SIGN_IN_BUTTON);
  await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on localhost' });
  // New project goes on to the project in the container, whose folder starts as the home
  // folder of claude's user there.
  await createSite(app);
  return app;
}

// An app with a message sent in a chat in the container on the local machine, where Claude
// isn't signed in, which the chat asks for, and what happens outside it, with you signing
// in held back.
async function signedOutChat(t: TestContext) {
  const { app, events } = await localContainer(t, { claude: [TURN], held: [new SignedIn()] });
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);
  await app.send('How does the site build?');
  await app.find({ name: 'Sign Claude in on localhost' });
  await app.find(SIGN_IN_BUTTON);
  return { app, events };
}

// A turn in which Claude reports a page it wrote in the container as a preview.
const PREVIEWED = 'I drew the pricing page.';
const PREVIEWING = new Turn().report('report-1', 'mcp-1', { kind: 'preview', file: '/workspace/pricing.html', title: 'Pricing page' }).reply(PREVIEWED).lines;

// An app with a page that Claude made in the container on the local machine open in its
// chat's side panel.
async function previewedChat(t: TestContext) {
  const { app } = await localContainer(t, { claude: [PREVIEWING] });
  await app.click(SIGN_IN_BUTTON);
  await app.find({ name: 'Claude is signed in as you@example.com.' });
  await app.click({ selector: '[role="dialog"] button', pattern: /^New project/ });
  await createSite(app);
  await app.send('Draw the pricing page');
  await app.find({ name: PREVIEWED });
  await app.click({ name: 'Open side panel' });
  await app.click({ name: 'Open' });
  await app.until("the preview's page", `document.querySelector('aside iframe[title="Pricing page"]') !== null`);
  return app;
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

// The same, but the container is on the local machine.
const STOPPED_CONTAINER_SESSIONS = {
  ...OFFLINE_HOST_SESSIONS,
  hosts: [{ id: 1, name: 'localhost', address: 'localhost', reach: 'localhost' }],
};

// The sessions of an app with an SSH host, build-box, where Claude runs as me, and nothing
// on it yet. The app hasn't reached it since it started.
const LINUX_HOST_SESSIONS = {
  tabs: [{ id: 1, title: 'Session 1' }],
  selectedId: 1,
  nextId: 2,
  projects: [],
  nextProjectId: 1,
  hosts: [{ id: 1, name: 'build-box', address: 'build-box', reach: 'floqix@build-box:2222 ssh-ed25519 AAAA', linux: { user: 'me', port: 2222 } }],
  nextHostId: 2,
};

// The same, but the host was added before Add a host set hosts up, so the app doesn't know
// how to reach it, and it has a project, Site, with the session in it.
const LINUX_HOST_NOT_SET_UP_SESSIONS = {
  ...LINUX_HOST_SESSIONS,
  tabs: [{ id: 1, title: 'Session 1', projectId: 1 }],
  projects: [{ id: 1, name: 'Site', path: '/home/gardener/site', open: true, hostId: 1 }],
  nextProjectId: 2,
  hosts: [{ id: 1, name: 'build-box', address: 'build-box', linux: { user: 'me', port: 22 } }],
};

// An app started with sessions, and with mocks of hosts.
async function startedWith(t: TestContext, sessions: object) {
  const folders = AppFolders.make(t);
  folders.sessions(sessions);
  return folders.startApp({ args: new HeldEvents(folders, []).args });
}

// An app started with OFFLINE_HOST_SESSIONS, on its chat.
async function offlineHost(t: TestContext) {
  const app = await startedWith(t, OFFLINE_HOST_SESSIONS);
  await app.find({ name: 'build-box is offline' });
  return app;
}

// An app started with sessions, and the conversations given (chats), on the Hosts page, and
// what happens outside it, with held held back.
async function hostsPageWith(t: TestContext, sessions: object, held: OutsideEvent[] = [], chats: ChatsByTabId = {}) {
  const folders = AppFolders.make(t);
  folders.sessions(sessions, chats);
  const events = new HeldEvents(folders, held);
  const app = await folders.startApp({ args: events.args, claude: [TURN] });
  await openHosts(app);
  return { app, events };
}

// Opens the Hosts page from app's sidebar, from the Hosts row, whose name goes on to how
// many hosts have an update, when any has, and waits until the local machine has been checked,
// which it is as the page opens.
async function openHosts(app: App) {
  await app.click({ selector: 'nav button', pattern: /^Hosts/ });
  await app.find({ name: 'Healthy', within: { selector: 'tbody tr', pattern: /^Local machine/ } });
}

// Opens the own page of the host called name, from its row on app's Hosts page.
async function openHostPage(app: App, name: string) {
  await app.click({ selector: 'td button', name });
  await app.find({ selector: 'h1', name });
}

// An app on the own page of a mock SSH host at address, which runs an older version of the host
// server than the latest, one that can update itself, and where Claude is signed out, in a
// window high enough for the whole page.
async function linuxHostPage(t: TestContext, address: string) {
  const { app } = await hostsOn(t, { claude: [TURN], hostVersion: UPDATES_ITSELF });
  await setUpLinuxHost(app, address);
  await skipSignIn(app);
  await openHosts(app);
  await openHostPage(app, address);
  await app.resize(800, 880);
  return app;
}

// An app on the Hosts page, with a container on the local machine where Claude is signed out,
// and a project, Site, in it, and what happens outside it, with you signing in held back.
async function signedOutContainer(t: TestContext) {
  const { app, events } = await localContainer(t, { claude: [TURN], held: [new SignedIn()] });
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);
  await openHosts(app);
  return { app, events };
}

// An app with a container on the local machine where Claude Code couldn't be installed, and a
// project, Site, in it; and what happens outside it, with the install held back.
async function containerWithoutClaude(t: TestContext) {
  const { app, events } = await addingContainer(t, { claude: [TURN] });
  events.fail(new ClaudeCodeDownloaded(), INSTALL_PROBLEM);
  await enterAddress(app, 'localhost');
  await app.find(TRY_AGAIN);
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);
  return { app, events };
}

// The same as signedOutContainer, with Claude signed in there.
async function signedInContainer(t: TestContext) {
  const { app } = await localContainer(t, { claude: [TURN] });
  await app.click(SIGN_IN_BUTTON);
  await app.find({ name: 'Claude is signed in as you@example.com.' });
  await app.click({ selector: '[role="dialog"] button', pattern: /^New project/ });
  await createSite(app);
  await openHosts(app);
  return app;
}

test('Hosts, in the sidebar, opens the Hosts page, with the local machine alone', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t, { claude: [TURN] });

  // When
  await openHosts(app);

  // Then
  Screenshots.check({ 'hosts-page': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'local-machine-alone', of: [HOSTS_HEADER, HOSTS_TABLE] }, { component: 'sidebar', name: 'hosts-row-selected', of: [{ selector: 'nav button', name: 'Hosts' }] }] }) });
});

test('Add, on the Hosts page, asks which kind of host to add', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t, { claude: [TURN] });
  await openHosts(app);

  // When
  await app.click({ selector: 'button', name: 'Add a container or host' });
  await app.find(CONTAINER_TILE);

  // Then
  Screenshots.check({ 'hosts-page-add': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'add-open', of: [HOSTS_HEADER, DIALOG] }] }) });
});

test("a click on a container, on the Hosts page, opens its own page, with everything that's checked of it and what came of that", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await signedInContainer(t);
  // Wide enough for each group's name to be beside its checks, and high enough for all of them.
  await app.resize(1100, 700);

  // When
  await openHostPage(app, 'localhost');
  await app.find({ name: 'Signed in as you@example.com' });

  // Then
  Screenshots.check({ 'host-page': await app.screenshot({ crops: [{ component: 'hosts-page/components/host-page', name: 'container-healthy', of: [{ selector: 'section', name: 'localhost' }] }, { component: 'common', name: 'card-section', of: [{ selector: 'section', name: 'Health' }] }, { component: 'common', name: 'meter-bar-small', of: [{ selector: 'div.bg-meter-track', nth: 0 }] }] }) });
});

test("the local machine's own page has everything but what isn't checked there, its connection and its memory", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t, { claude: [TURN] });
  await openHosts(app);
  await app.resize(800, 700);

  // When
  await openHostPage(app, 'Local machine');
  await app.find({ name: 'Signed in' });

  // Then
  Screenshots.check({ 'host-page-local': await app.screenshot({ crops: [{ component: 'hosts-page/components/host-page', name: 'local-machine', of: [{ selector: 'section', name: 'Local machine' }] }] }) });
});

test("an SSH host's own page says what's wrong with it, and what to do about each, with Reconnect where that does it, in the narrowest window too", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await linuxHostPage(t, FULL_DISK_HOST);
  await app.find({ name: 'Signed out' });

  // When
  const page = await app.screenshot({ crops: [{ component: 'hosts-page/components/host-page', name: 'unhealthy', of: [{ selector: 'section', name: FULL_DISK_HOST }] }] });
  await app.resize(App.NARROWEST, 880);

  // Then
  Screenshots.check({ 'host-page-unhealthy': page, 'host-page-narrow': await app.screenshot({ crops: [{ component: 'hosts-page/components/host-page', name: 'narrowest', of: [{ selector: 'section', name: FULL_DISK_HOST }] }] }) });
});

test("a host's own page says when its host server is too old to say what each check found, and has all of it once it's updated from there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await linuxHostPage(t, OUTDATED_HOST);
  await app.find({ pattern: /says only which checks fail/ });
  const outdated = await app.screenshot({ crops: [{ component: 'hosts-page/components/host-page', name: 'outdated', of: [{ selector: 'section', name: OUTDATED_HOST }] }] });

  // When
  await app.click({ selector: 'button', name: 'Update to 1.6.7' });
  await app.click(UPDATE_BUTTON);
  await app.find({ name: `${OUTDATED_HOST} is up to date` });
  await app.click(DONE_BUTTON);
  await app.find({ name: 'New ones start and exit' });

  // Then
  Screenshots.check({ 'host-page-outdated': outdated, 'host-page-updated': await app.screenshot() });
});

test("Hosts, on a host's own page, goes back to the table as you left it, searched", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsPageWith(t, LINUX_HOST_SESSIONS);
  await app.click({ selector: 'button', name: 'Search hosts' });
  await app.waitForFocus({ selector: 'input', name: 'Search hosts' });
  await app.type('build');
  await openHostPage(app, 'build-box');

  // When
  await app.click({ selector: 'main section button', name: 'Hosts' });
  await app.find({ selector: 'td button', name: 'build-box' });

  // Then
  Screenshots.check({ 'hosts-page-back': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'searched', of: [HOSTS_HEADER, HOSTS_TABLE] }] }) });
});

test("a container on an older version than the latest says so in the Hosts page's Version, and the sidebar counts it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t, { claude: [TURN], hostVersion: '1.6.3' });
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);

  // When
  await openHosts(app);
  await app.find({ selector: 'button', name: 'Update localhost to 1.6.7' });

  // Then
  Screenshots.check({ 'hosts-page-update': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'unhealthy-with-update', of: [HOSTS_HEADER, HOSTS_TABLE] }] }) });
});

test('Update to, on the Hosts page, has the app update the container on the local machine, which it then shows up to date', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t, { claude: [TURN], hostVersion: '1.6.3' });
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);
  await openHosts(app);
  await app.click({ selector: 'button', name: 'Update localhost to 1.6.7' });

  // When
  await app.click({ selector: '[role="dialog"] button', name: 'Update' });
  await app.find({ name: 'localhost is up to date' });

  // Then
  Screenshots.check({ 'hosts-page-updated': await app.screenshot({ crops: [{ component: 'hosts-page/components/update-host-dialog', name: 'local-up-to-date', of: [DIALOG] }, { component: '', name: 'step-line-done-with-detail', of: [{ ...STEP_LINE, pattern: /^localhost is up to date/ }] }] }) });
});

test('Update to, on the Hosts page, offers to update a container on a remote host from there, and says that it stops Claude at work', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await remoteAddress(t, { claude: [WORKING_TURN], hostVersion: UPDATES_ITSELF });
  await app.click(SIGN_IN_BUTTON);
  await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on build-box' });
  await nameSite(app);
  await app.send('How does the site build?');
  await openHosts(app);

  // When
  await app.click(UPDATE_BUILD_BOX);
  await app.find(UPDATE_BUTTON);

  // Then
  Screenshots.check({ 'hosts-page-update-in-place': await app.screenshot({ crops: [{ component: 'hosts-page/components/update-host-dialog', name: 'in-place-while-claude-works', of: [DIALOG] }] }) });
});

test('an SSH host that updates itself goes through its steps, and is then up to date', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await hostsOn(t, { claude: [TURN], hostVersion: UPDATES_ITSELF, held: [new Updated()] });
  await setUpLinuxHost(app);
  await skipSignIn(app);
  await openHosts(app);
  await app.click(UPDATE_BUILD_BOX);

  // When
  await app.click(UPDATE_BUTTON);
  await app.find({ name: 'Installing version 1.6.7' });
  const installing = await app.screenshot({ crops: [{ component: 'hosts-page/components/update-host-dialog', name: 'updating-in-place', of: [DIALOG] }] });
  events.happen(new Updated());
  await app.find({ name: 'build-box is up to date' });

  // Then
  Screenshots.check({ 'hosts-page-updating-in-place': installing, 'hosts-page-updated-in-place': await app.screenshot({ crops: [{ component: 'hosts-page/components/update-host-dialog', name: 'updated-in-place', of: [DIALOG] }] }) });
});

test("Update to, on the Hosts page, shows the command that updates an SSH host whose host server can't update itself yet", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t, { claude: [TURN], hostVersion: '1.6.3' });
  await setUpLinuxHost(app);
  await skipSignIn(app);
  await openHosts(app);

  // When
  await app.click(UPDATE_BUILD_BOX);
  await app.find({ ...COMMAND, pattern: /sudo sh/ });

  // Then
  Screenshots.check({ 'hosts-page-update-ssh-host': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'hosts-page/components/update-host-dialog', name: 'command-ssh-host', of: [DIALOG] }, { component: '', name: 'step-line-pending-with-detail', of: [{ ...STEP_LINE, pattern: /^Waiting for build-box to restart/ }] }] }) });
});

test('Reconnect, on the Hosts page, goes through the steps that added a container again, down to signing Claude in, where it was signed out', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await signedOutContainer(t);

  // When
  await app.click(RECONNECT_LOCALHOST);
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-page-reconnect': await app.screenshot({ crops: [SetupStepCrops.ofInstalling('one-step'), { component: 'hosts-page', name: 'reconnect-host-dialog-sign-in', of: [DIALOG] }] }) });
});

test("a container is healthy again on the Hosts page, once you've signed Claude in from Reconnect", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await signedOutContainer(t);
  await app.click(RECONNECT_LOCALHOST);
  await app.click(SIGN_IN_BUTTON);
  await app.find({ selector: 'button', name: 'Open the page again' });

  // When
  events.happen(new SignedIn());
  await app.find(DONE_BUTTON);
  const signedIn = await app.screenshot({ crops: [{ component: 'hosts-page', name: 'reconnect-host-dialog-signed-in', of: [DIALOG] }] });
  await app.click(DONE_BUTTON);
  await app.waitUntilGone({ selector: '[role="dialog"]' });
  // The container, and the local machine.
  await app.waitForCount({ name: 'Healthy' }, 2);

  // Then
  Screenshots.check({ 'hosts-page-reconnect-signed-in': signedIn, 'hosts-page-reconnected': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'all-healthy', of: [HOSTS_HEADER, HOSTS_TABLE] }] }) });
});

test('Reconnect installs Claude Code by itself in a container without it, and goes on to signing Claude in', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await containerWithoutClaude(t);
  await openHosts(app);
  events.happen(new ClaudeCodeDownloaded());

  // When
  await app.click(RECONNECT_LOCALHOST);
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-page-reconnect-installed': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'reconnect-host-dialog-installed', of: [DIALOG] }] }) });
});

test('Reconnect gets the container on the local machine running again by itself, with no command to run', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsPageWith(t, STOPPED_CONTAINER_SESSIONS);

  // When
  await app.click(RECONNECT_LOCALHOST);
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-page-reconnect-local': await app.screenshot() });
});

test("Reconnect says beside Advanced which folder a container has mounted, and has it in the command that runs the container again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const [host] = OFFLINE_HOST_SESSIONS.hosts;
  const { app } = await hostsPageWith(t, { ...OFFLINE_HOST_SESSIONS, hosts: [{ ...host, mount: REMOTE_FOLDER }] }, [new CommandRan()]);

  // When
  await app.click(RECONNECT_BUILD_BOX);
  await app.find({ ...COMMAND, pattern: / --mount "\/srv\/garden"$/ });

  // Then
  Screenshots.check({ 'hosts-page-reconnect-mounted': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'container-advanced-section-collapsed-with-folder', of: [ADVANCED_SECTION] }] }) });
});

test("Reconnect shows the command that sets an SSH host up again, once the app couldn't connect to it by itself", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsPageWith(t, LINUX_HOST_NOT_SET_UP_SESSIONS, [new CommandRan()]);

  // When
  await app.click(RECONNECT_BUILD_BOX);
  await app.find({ ...COMMAND, pattern: /sudo sh/ });

  // Then
  Screenshots.check({ 'hosts-page-reconnect-command': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'hosts-page', name: 'reconnect-host-dialog-command', of: [DIALOG] }] }) });
});

test('a container that has moved keeps its projects, once Reconnect has been given its new address', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await hostsPageWith(t, OFFLINE_HOST_SESSIONS, [new CommandRan()]);
  await app.click(RECONNECT_BUILD_BOX);
  await app.find({ ...COMMAND, pattern: /docker run/ });

  // When
  // The field's text is shorter than the field, so a click in its middle goes to its end.
  await app.click(ADDRESS_FIELD);
  await app.type('-2');
  events.happen(new CommandRan());
  await app.click(SIGN_IN_BUTTON);
  await app.click(DONE_BUTTON);
  await app.find({ selector: 'td button', name: 'build-box-2' });
  // The container, and the local machine.
  await app.waitForCount({ name: 'Healthy' }, 2);

  // Then
  Screenshots.check({ 'hosts-page-reconnect-moved': await app.screenshot() });
});

test("a container is unhealthy on the Hosts page once Anthropic has rejected Claude's sign-in there, in a chat", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await signedInSession(t, { claude: [new Turn().signInFailed(SIGN_IN_REJECTED).lines] });
  await app.send('How does the site build?');
  await app.find({ name: 'Sign Claude in on localhost' });

  // When
  await openHosts(app);
  await app.find(RECONNECT_LOCALHOST);

  // Then
  Screenshots.check({ 'hosts-page-sign-in-rejected': await app.screenshot() });
});

test("a container on a remote host that the app can't reach is offline on the Hosts page, and its own page says why, with Reconnect", { timeout: TIMEOUT }, async (t) => {
  // Given
  const [host] = OFFLINE_HOST_SESSIONS.hosts;
  const { app } = await hostsPageWith(t, { ...OFFLINE_HOST_SESSIONS, hosts: [{ ...host, reach: 'claude@build-box:2222 ssh-ed25519 AAAA' }] });
  await app.find(RECONNECT_BUILD_BOX);
  const table = await app.screenshot({ crops: [{ component: 'hosts-page', name: 'offline', of: [HOSTS_HEADER, HOSTS_TABLE] }] });

  // When
  await openHostPage(app, 'build-box');
  await app.find({ pattern: /Connection refused/ });

  // Then
  Screenshots.check({ 'hosts-page-offline': table, 'host-page-offline': await app.screenshot({ crops: [{ component: 'hosts-page/components/host-page', name: 'offline', of: [{ selector: 'section', name: 'build-box' }] }] }) });
});

test('in the narrowest window, the Hosts page keeps the names and Status, and leaves out Version and Sessions', { timeout: TIMEOUT }, async (t) => {
  // Given
  const [host] = LINUX_HOST_SESSIONS.hosts;
  const name = 'build-box-for-the-gardening-club.example.com';
  const { app } = await hostsPageWith(t, { ...LINUX_HOST_SESSIONS, hosts: [{ ...host, name, address: name }] });

  // When
  await app.resize(App.NARROWEST, 600);
  await app.find({ selector: 'td button', name: `Reconnect ${name}` });

  // Then
  Screenshots.check({ 'hosts-page-narrow': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'narrowest', of: [HOSTS_HEADER, HOSTS_TABLE] }] }) });
});

test("in a wide window, the Hosts page counts a host's unread sessions, and those that stopped on an error", { timeout: TIMEOUT }, async (t) => {
  // Given
  const unread = { unseen: true, answeredAt: App.NOW };
  const tabs = [
    { id: 1, title: 'Session 1' },
    { id: 2, title: 'Session 2', ...unread },
    { id: 3, title: 'Session 3', ...unread },
    { id: 4, title: 'Session 4' },
    { id: 5, title: 'Session 5', projectId: 1 },
  ];
  // Session 4 stopped on an error.
  const chats = { 4: { messages: [{ role: 'user', text: 'Water the beds', at: 1 }, { role: 'error', text: 'API Error: Overloaded' }] } };
  const { app } = await hostsPageWith(t, { ...LINUX_HOST_NOT_SET_UP_SESSIONS, hosts: LINUX_HOST_SESSIONS.hosts, tabs, nextId: 6 }, [], chats);

  // When
  await app.resize(1000, 600);
  await app.find({ selector: 'th', name: 'Sessions' });

  // Then
  Screenshots.check({ 'hosts-page-sessions': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'sessions-counted', of: [HOSTS_HEADER, HOSTS_TABLE] }] }) });
});

test('a search that finds no host says so and offers to clear it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsPageWith(t, LINUX_HOST_SESSIONS);
  await app.click({ selector: 'button', name: 'Search hosts' });
  await app.waitForFocus({ selector: 'input', name: 'Search hosts' });

  // When
  await app.type('staging');
  await app.find({ name: 'Clear search' });

  // Then
  Screenshots.check({ 'hosts-page-search-no-match': await app.screenshot({ crops: [{ component: 'hosts-page', name: 'search-no-match', of: [HOSTS_HEADER, HOSTS_TABLE, { name: 'Clear search' }] }] }) });
});

test("a host's ⋮, on the Hosts page and on its own page, opens a menu that starts a project there or removes the host", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsPageWith(t, LINUX_HOST_SESSIONS);

  // When
  await app.click(BUILD_BOX_MENU);
  await app.find(REMOVE_HOST);
  const table = await app.screenshot({ crops: [{ component: 'hosts-page', name: 'host-actions-menu-open', of: [{ selector: 'tr', pattern: /^build-box/ }, MENU] }] });
  await app.press('Escape');
  await app.waitUntilGone(MENU);
  await openHostPage(app, 'build-box');
  await app.click(BUILD_BOX_MENU);
  await app.find(REMOVE_HOST);
  const page = await app.screenshot({ crops: [{ component: 'hosts-page/components/host-page', name: 'menu-open', of: [{ selector: 'main section button', name: 'Hosts' }, BUILD_BOX_MENU, MENU] }] });

  // Then
  Screenshots.check({ 'hosts-page-menu': table, 'host-page-menu': page });
});

test("Remove host, in a host's menu on the Hosts page, asks before it removes it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsPageWith(t, LINUX_HOST_SESSIONS);

  // When
  await app.click(BUILD_BOX_MENU);
  await app.click(REMOVE_HOST);
  await app.find({ name: 'Remove build-box?' });

  // Then
  Screenshots.check({ 'hosts-page-remove': await app.screenshot({ crops: [{ component: '', name: 'remove-host-dialog', of: [DIALOG] }] }) });
});

test('New project asks first where the project runs: the local machine, a container, or Add a container or host', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);

  // When
  await app.click({ name: 'New project' });
  await app.find(ADD_HOST_ROW);

  // Then
  Screenshots.check({ 'hosts-where': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'where', of: [DIALOG] }, { component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'machine-list', of: [{ selector: '[role="dialog"] button', pattern: /^Local machine/ }, ADD_HOST_ROW] }] }) });
});

test("Add a container or host, on New project's first step, asks which to add: a container or an SSH host", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await app.click({ name: 'New project' });

  // When
  await app.click(ADD_HOST_ROW);
  await app.find(CONTAINER_TILE);

  // Then
  Screenshots.check({ 'hosts-kind': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'container-or-ssh-host', of: [DIALOG] }, { component: 'sidebar/components/projects-section/components/new-project-dialog/components/host-kind-list', name: 'container-or-ssh-host', of: [CONTAINER_TILE, SSH_HOST_TILE] }, { component: 'sidebar/components/projects-section/components/new-project-dialog/components/host-kind-list', name: 'choice-tile', of: [CONTAINER_TILE] }] }) });
});

test("Container, in Add a container or host, goes straight on to the host's address, with the command to run on a remote one", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await app.click({ name: 'New project' });
  await app.click(ADD_HOST_ROW);

  // When
  await app.click(CONTAINER_TILE);
  await app.find(ADDRESS_FIELD);
  await app.find({ ...COMMAND, pattern: /docker run/ });

  // Then
  Screenshots.check({ 'hosts-address': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'container-empty', of: [HOST_SETUP_STEPS] }, { component: '', name: 'command-box-container', of: [COMMAND_BOX] }, { component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'add-host-step-container', of: [DIALOG] }] }) });
});

test("Advanced, in Add a container, asks for a folder of the host's to mount, and says where it is in the container", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t);
  // High enough for all of the command, as its mask would cover the dialog's buttons otherwise.
  await app.resize(800, 760);

  // When
  await app.click(ADVANCED);
  await app.find(MOUNT_FIELD);

  // Then
  Screenshots.check({ 'hosts-advanced': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'container-advanced-section-empty', of: [ADVANCED_SECTION] }] }) });
});

test("on the local machine, Add a container downloads the container's image by itself, saying how much of it has come", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t, { held: [new Downloaded()] });
  // High enough for all four steps.
  await app.resize(800, 760);

  // When
  await enterAddress(app, 'localhost');
  await app.find({ name: '87 of 131 MB' });

  // Then
  Screenshots.check({ 'hosts-downloading': await app.screenshot({ crops: [SetupStepCrops.ofConnecting('downloading'), SetupStepCrops.ofInstalling('waiting-to-start'), { component: 'host-setup-steps', name: 'local-downloading', of: [HOST_SETUP_STEPS] }, { component: 'local-setup-steps', name: 'downloading', of: [{ ...SETUP_STEP_SUMMARY, within: { selector: 'li:has(> div > h3)', pattern: /Start the container/ } }] }, { component: '', name: 'step-line-running-progress', of: [{ ...STEP_LINE, pattern: /^Downloading the container's image/ }] }] }) });
});

test('Add a container installs Claude Code in the container by itself, as it comes without it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t, { held: [new ClaudeCodeDownloaded()] });

  // When
  await enterAddress(app, 'localhost');
  await app.find({ name: 'Downloading Claude Code and verifying its checksum' });

  // Then
  Screenshots.check({ 'hosts-installing': await app.screenshot({ crops: [SetupStepCrops.ofConnecting('done'), SetupStepCrops.ofInstalling('under-way'), { component: 'host-setup-steps', name: 'installing-claude-code', of: [HOST_SETUP_STEPS] }, { component: 'local-setup-steps', name: 'started', of: [{ ...SETUP_STEP_SUMMARY, within: { selector: 'li:has(> div > h3)', pattern: /Start the container/ } }] }, { component: '', name: 'step-status-icon-running', of: [{ ...STEP_LINE, pattern: /^Downloading Claude Code/ }] }] }) });
});

test('Add a container goes on to signing Claude in by itself, once Claude Code is installed in the container', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t);

  // When
  await enterAddress(app, 'localhost');
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-sign-in': await app.screenshot({ crops: [{ component: 'host-setup-steps', name: 'sign-in', of: [HOST_SETUP_STEPS] }, { component: 'claude-sign-in-panel', name: 'ready', of: [CLAUDE_SIGN_IN] }] }) });
});

test('on the local machine, Add a container looks for the folder to mount, and starts the container with it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t);
  await enterFolder(app, LOCAL_FOLDER);

  // When
  await enterAddress(app, 'localhost');
  await app.find(SIGN_IN_BUTTON);
  // Opens the steps that started the container, in a window high enough for them.
  await app.resize(800, 960);
  await app.click({ selector: 'button', pattern: /^4 steps done/, within: { selector: 'li', pattern: /Start the container/ } });
  await app.find({ name: 'Found the folder' });

  // Then
  Screenshots.check({ 'hosts-mounted': await app.screenshot({ crops: [{ component: 'local-setup-steps', name: 'started-with-folder', of: [{ ...SETUP_STEP_SUMMARY, within: { selector: 'li:has(> div > h3)', pattern: /Start the container/ } }] }] }) });
});

test("Sign in with your browser opens Claude's page, and waits for you to sign in there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t, { held: [new SignedIn()] });

  // When
  await app.click(SIGN_IN_BUTTON);
  await app.find({ selector: 'button', name: 'Open the page again' });

  // Then
  Screenshots.check({ 'hosts-signing-in': await app.screenshot({ crops: [{ component: 'host-setup-steps', name: 'waiting-for-browser', of: [HOST_SETUP_STEPS] }, { component: 'claude-sign-in-panel', name: 'waiting-for-browser', of: [CLAUDE_SIGN_IN] }] }) });
});

test("Add a container ticks its last step off by itself, once you've signed in on Claude's page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await localContainer(t, { held: [new SignedIn()] });
  await app.click(SIGN_IN_BUTTON);
  await app.find({ selector: 'button', name: 'Open the page again' });

  // When
  events.happen(new SignedIn());
  await app.find({ name: 'Claude is signed in as you@example.com.' });

  // Then
  Screenshots.check({ 'hosts-signed-in': await app.screenshot({ crops: [{ component: 'host-setup-steps', name: 'signed-in', of: [HOST_SETUP_STEPS] }, { component: 'claude-sign-in-panel', name: 'signed-in', of: [CLAUDE_SIGN_IN] }] }) });
});

test("Use a code instead asks for the code that Claude's page shows", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);

  // When
  await app.click(USE_CODE_BUTTON);
  await app.find({ selector: 'input', name: 'Paste the code' });

  // Then
  Screenshots.check({ 'hosts-code': await app.screenshot({ crops: [{ component: 'host-setup-steps', name: 'code', of: [HOST_SETUP_STEPS] }, { component: 'claude-sign-in-panel', name: 'code', of: [CLAUDE_SIGN_IN] }] }) });
});

test("New project on the container goes on to the project in it, with its folder starting in the home folder of claude's user there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);
  await app.click(SIGN_IN_BUTTON);

  // When
  // The container's row in the sidebar says New project on localhost too, under the
  // dialog.
  await app.click({ selector: '[role="dialog"] button:enabled', name: 'New project on localhost' });
  await app.find({ name: LOCAL_PROJECT });

  // Then
  Screenshots.check({ 'hosts-added': await app.screenshot({ crops: [{ component: 'project-folder-field', name: 'folder-container', of: [FOLDER_FIELD] }, { component: 'common/dialog', name: 'with-back-arrow', of: [{ selector: '[role="dialog"]', pattern: /^New project on localhost/ }] }] }) });
});

test('New project says that Claude in a container sees the folder mounted there too, and where to find it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t);
  await enterFolder(app, LOCAL_FOLDER);
  await enterAddress(app, 'localhost');
  await app.find(SIGN_IN_BUTTON);
  await app.press('Escape');
  await app.waitUntilGone(DIALOG);

  // When
  await app.click({ name: 'New project' });
  const mounted = { name: 'Container · Claude sees only the container and the folder mounted in it' };
  await app.find(mounted);
  const where = await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'machine-list-container-with-folder', of: [{ selector: '[role="dialog"] button', pattern: /^Local machine/ }, ADD_HOST_ROW] }] });
  await app.click(mounted);
  await app.find({ name: LOCAL_PROJECT });

  // Then
  Screenshots.check({ 'hosts-where-mounted': where, 'hosts-mounted-project': await app.screenshot({ crops: [{ component: 'project-folder-field', name: 'folder-container-with-mount', of: [FOLDER_FIELD] }] }) });
});

test("closing New project, once Add a container has added a container, leaves the focus on the container's row in the sidebar", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);

  // When
  await app.press('Escape');
  // The container's row says New project once the app has reached it.
  await app.waitForFocus({ selector: '[data-host-row] button', pattern: /localhost/ });

  // Then
  Screenshots.check({ 'hosts-added-row': await app.screenshot({ crops: [{ component: 'sidebar', name: 'container-added', of: [SIDEBAR] }, { component: 'sidebar', name: 'hosts-row', of: [{ selector: 'nav button', name: 'Hosts' }] }, { component: 'sidebar/components/projects-section', name: 'container-added', of: [PROJECTS_SECTION] }, { component: 'sidebar/components/projects-section/components/host-row', name: 'new-project', of: [{ selector: '[data-host-row]', pattern: /^localhost/ }] }] }) });
});

test("a container's row opens New project in it, with the way back to where the project runs", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t);
  await app.press('Escape');

  // When
  await app.click({ selector: '[data-host-row] button', pattern: /localhost/ });
  await app.find({ name: LOCAL_PROJECT });

  // Then
  Screenshots.check({ 'hosts-new-project': await app.screenshot() });
});

test('Add a container looks for a remote host as soon as it has its address, and waits for the container there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t, { held: [new CommandRan()] });

  // When
  await enterAddress(app, 'build-box');
  await app.find({ name: 'Found' });

  // Then
  Screenshots.check({ 'hosts-remote-waiting': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'remote-waiting', of: [HOST_SETUP_STEPS] }] }) });
});

test('the folder to mount goes into the command that runs the container on a remote host', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await remoteAddress(t, { held: [new CommandRan()] });
  await app.find({ name: 'Found' });
  // High enough for all of the command, as its mask would cover the dialog's buttons otherwise.
  await app.resize(800, 760);

  // When
  await enterFolder(app, REMOTE_FOLDER);
  await app.find({ ...COMMAND, pattern: / --mount "\/srv\/garden"$/ });
  await app.find({ name: 'Found' });

  // Then
  Screenshots.check({ 'hosts-remote-mounting': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'container-advanced-section-folder', of: [ADVANCED_SECTION] }] }) });
});

test("Add a container says so when what's typed in can't be a host's address", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t);

  // When
  await enterAddress(app, 'build box');
  await app.find({ name: "build box isn't a valid hostname or IP address." });

  // Then
  Screenshots.check({ 'hosts-address-wrong': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'address-wrong', of: [HOST_SETUP_STEPS] }] }) });
});

test('Add a container connects to the container on a remote host by itself, once the command has run there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await remoteAddress(t, { held: [new CommandRan()] });
  await app.find({ name: 'Found' });

  // When
  events.happen(new CommandRan());
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-remote-connected': await app.screenshot({ mask: [COMMAND] }) });
});

test('SSH host, in Add a container or host, goes on to Add a host, in a copy started as a user starts it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t, { args: [] });
  await app.click({ name: 'New project' });
  await app.click(ADD_HOST_ROW);

  // When
  await app.click(SSH_HOST_TILE);
  await app.find({ ...COMMAND, pattern: /sudo sh/ });

  // Then
  Screenshots.check({ 'hosts-ssh-add': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'ssh-host-empty', of: [HOST_SETUP_STEPS] }, { component: '', name: 'command-box-ssh-host', of: [COMMAND_BOX] }, { component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'add-host-step-ssh-host', of: [DIALOG] }] }) });
});

test('Add a host looks for the Linux host as soon as it has its address, and waits for the command to run there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t, { held: [new CommandRan()] });

  // When
  await enterLinuxHost(app, 'build-box');
  await app.find({ name: 'Found' });

  // Then
  Screenshots.check({ 'hosts-ssh-waiting': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'ssh-host-waiting', of: [HOST_SETUP_STEPS] }] }) });
});

test('Add a host connects to the Linux host by itself, once the command has run there, installs Claude Code and goes on to signing Claude in', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await hostsOn(t, { held: [new CommandRan()] });
  await enterLinuxHost(app, 'build-box');
  await app.find({ name: 'Found' });

  // When
  events.happen(new CommandRan());
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-ssh-sign-in': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'ssh-host-connected', of: [HOST_SETUP_STEPS] }] }) });
});

test("Add a host ticks its last step off by itself, once you've signed in on Claude's page", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await setUpLinuxHost(app);

  // When
  await app.click(SIGN_IN_BUTTON);
  await app.find(LINUX_HOST_READY);

  // Then
  Screenshots.check({ 'hosts-ssh-ready': await app.screenshot({ mask: [COMMAND] }) });
});

test("a host that Add a host has set up goes on to a project there, which asks for its folder's absolute path", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await setUpLinuxHost(app);
  await app.click(SIGN_IN_BUTTON);

  // When
  await app.click(LINUX_HOST_READY);
  await app.find({ name: 'Its sessions run on build-box, as me, in its folder there.' });

  // Then
  Screenshots.check({ 'hosts-ssh-project': await app.screenshot({ crops: [{ component: 'project-folder-field', name: 'folder-ssh-host', of: [FOLDER_FIELD] }] }) });
});

test("Create project, on a host, says so under the folder when that isn't there on the host", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await setUpLinuxHost(app);
  await app.click(SIGN_IN_BUTTON);
  await app.click(LINUX_HOST_READY);
  await app.click({ name: 'My project' });
  await app.type('Site');
  await app.click({ name: '/home/you/code/my-project' });
  // A mock host has every folder but those named gone (see CheckFolderMockRequestHandler).
  await app.type('/home/me/gone');

  // When
  await app.click({ selector: 'button', name: 'Create project' });
  await app.find({ name: "There's no folder at that path on build-box." });

  // Then
  Screenshots.check({ 'hosts-ssh-project-no-folder': await app.screenshot({ crops: [{ component: 'project-folder-field', name: 'folder-not-there-on-host', of: [FOLDER_FIELD] }] }) });
});

test('the back arrow, on the project on a host that Add a host has just set up, goes back to Add a host, as you left it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await hostsOn(t);
  await setUpLinuxHost(app);
  await app.click(SIGN_IN_BUTTON);
  await app.click(LINUX_HOST_READY);
  await app.find({ name: 'Its sessions run on build-box, as me, in its folder there.' });

  // When
  await app.click(BACK_ARROW);
  await app.find(LINUX_HOST_READY);

  // Then
  // It looks as it did before you went on.
  Screenshots.check({ 'hosts-ssh-ready': await app.screenshot({ mask: [COMMAND] }) });
});

test('a project on a host that was never set up says so in its chat, and to add the host again', { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(LINUX_HOST_NOT_SET_UP_SESSIONS);

  // When
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
  await app.find({ name: "build-box hasn't been set up" });

  // Then
  Screenshots.check({ 'hosts-ssh-not-set-up': await app.screenshot({ crops: [{ component: 'claude-input', name: 'host-offline-banner-not-set-up', of: [HOST_OFFLINE_BANNER] }] }) });
});

test('Add a host, given a host the app has already, sets it up and keeps its projects', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await startedWith(t, LINUX_HOST_NOT_SET_UP_SESSIONS);

  // When
  await setUpLinuxHost(app);
  await app.click({ selector: 'button', name: 'Sign in later' });
  await app.click({ selector: '[role="dialog"] button', name: 'Cancel' });
  await app.waitUntilGone({ selector: '[role="dialog"]' });

  // Then
  Screenshots.check({ 'hosts-ssh-again': await app.screenshot() });
});

test('New project lists an SSH host as one, saying Claude can use the whole host', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await startedWith(t, LINUX_HOST_SESSIONS);

  // When
  await app.click({ name: 'New project' });
  await app.find({ name: 'SSH host · Claude can use the whole host' });

  // Then
  Screenshots.check({ 'hosts-ssh-where': await app.screenshot({ crops: [{ component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'where-host-offline', of: [DIALOG] }, { component: 'sidebar/components/projects-section/components/new-project-dialog', name: 'machine-list-host-offline', of: [{ selector: '[role="dialog"] button', pattern: /^Local machine/ }, ADD_HOST_ROW] }] }) });
});

test("New project lists a host that was never set up, but can't run a project there, and says to add it again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await startedWith(t, LINUX_HOST_NOT_SET_UP_SESSIONS);

  // When
  await app.click({ name: 'New project' });
  await app.find({ name: 'SSH host · Add it again, at the same address, to set it up' });

  // Then
  Screenshots.check({ 'hosts-ssh-where-not-set-up': await app.screenshot() });
});

test("a project in a container the app can't reach shows the container offline, in the sidebar and in its chat", { timeout: TIMEOUT }, async (t) => {
  // Given
  const folders = AppFolders.make(t);
  folders.sessions(OFFLINE_HOST_SESSIONS);

  // When
  const app = await folders.startApp({ args: new HeldEvents(folders, []).args });
  await app.find({ name: 'build-box is offline' });

  // Then
  Screenshots.check({ 'hosts-offline': await app.screenshot({ crops: [{ component: 'claude-input', name: 'host-offline-banner', of: [HOST_OFFLINE_BANNER] }, { component: 'sidebar', name: 'container-offline', of: [SIDEBAR] }, { component: 'sidebar/components/projects-section', name: 'container-offline', of: [PROJECTS_SECTION] }, { component: 'sidebar/components/projects-section/components/project-item', name: 'in-a-container', of: [{ selector: 'div:has(> [data-project-row])', pattern: /^Site/ }] }, { component: 'sidebar/components/projects-section/components/host-row', name: 'offline', of: [{ selector: '[data-host-row]', pattern: /^build-box/ }] }] }) });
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
  const app = await signedInSession(t);

  // When
  await app.send('How does the site build?');
  await app.find({ name: REPLY });

  // Then
  Screenshots.check({ 'hosts-chat-reply': await app.screenshot() });
});

test("the side panel's Performance tab says that it can't measure a session in a container", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await signedInSession(t);
  await app.click({ name: 'Open side panel' });

  // When
  await app.click({ name: 'Performance', within: SIDE_PANEL });
  await app.find({ pattern: /^This session runs on localhost/ });

  // Then
  Screenshots.check({ 'hosts-performance-tab': await app.screenshot({ crops: [{ component: 'claude-input/components/chat-side-panel/components/chat-performance', name: 'in-a-container', of: [SIDE_PANEL] }] }) });
});

test('a message in a chat in a container without Claude Code ends in a card that shows it being installed there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await addingContainer(t, { claude: [TURN], held: [new ClaudeCodeDownloaded()] });
  await enterAddress(app, 'localhost');
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);

  // When
  await app.send('How does the site build?');
  await app.find({ name: 'Install Claude Code on localhost' });

  // Then
  Screenshots.check({ 'hosts-chat-installing': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'sign-in-card-installing', of: [{ selector: 'section', name: 'Install Claude Code on localhost' }] }, { component: 'status-indicator', name: 'failed', of: [{ selector: '[data-tab-row]', pattern: /^How does the site/ }] }] }) });
});

test("Install Claude Code, in a chat's card, installs it in the container and goes on to signing Claude in", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await containerWithoutClaude(t);
  await app.send('How does the site build?');
  await app.find({ name: 'Install Claude Code on localhost' });
  events.happen(new ClaudeCodeDownloaded());

  // When
  await app.click(INSTALL_BUTTON);
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-chat-installed': await app.screenshot() });
});

test('a session in a container forks into a new one there, right under it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await signedInSession(t);
  await app.send('How does the site build?');
  await app.find({ name: REPLY });

  // When
  await app.click({ pattern: /^Fork this session/, nth: -1 });
  await app.find({ selector: '[data-tab-row]', pattern: /^Fork of How does the site build\?/ });

  // Then
  Screenshots.check({ 'hosts-forked': await app.screenshot() });
});

test("Skills in the + menu of a session in a container is for its whole project, whose copies are all that Claude there has", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await signedInSession(t);
  await app.waitForFocus({ name: 'Prompt' });

  // When
  await app.click({ name: 'Add files or skills' });
  await app.find({ name: 'Turn skills on or off in this project' });

  // Then
  Screenshots.check({ 'hosts-add-menu-skills': await app.screenshot({ crops: [{ component: 'claude-input/components/text-box/components/add-menu', name: 'open-on-host', of: [MENU, TEXT_BOX] }] }) });
});

test("Skills in the + menu of a session in a container opens the project's page on its skills", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await signedInSession(t);
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.waitForFocus({ selector: 'main h1', name: 'Site' });

  // Then
  assert.deepEqual(await app.texts({ selector: 'main [role="tab"][aria-selected="true"]' }), ['Skills']);
});

test("Escape on the project's page that the + menu opened goes back to the chat in a container, where what you type goes in the text box", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await signedInSession(t);
  await app.waitForFocus({ name: 'Prompt' });
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.waitForFocus({ selector: 'main h1', name: 'Site' });

  // When
  await app.press('Escape');
  await app.waitUntilGone({ selector: 'main h1', name: 'Site' });
  await app.type('How does the site build?');

  // Then
  assert.equal((await app.find({ name: 'Prompt' })).value, 'How does the site build?');
});

test("a message in a chat in a container where Claude isn't signed in ends in a card that signs it in there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await localContainer(t, { claude: [TURN], held: [new SignedIn()] });
  await app.click({ selector: 'button', name: 'Sign in later' });
  await createSite(app);

  // When
  await app.send('How does the site build?');
  await app.find({ name: 'Sign Claude in on localhost' });
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-chat-sign-in': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'sign-in-card', of: [{ selector: 'section', name: 'Sign Claude in on localhost' }] }, { component: 'claude-sign-in-panel', name: 'in-chat', of: [{ selector: 'div:has(> div[role="status"])', within: { selector: 'section', name: 'Sign Claude in on localhost' } }] }] }) });
});

test("the message goes again by itself, once you've signed Claude in from the chat's card", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await signedOutChat(t);
  await app.click(SIGN_IN_BUTTON);
  await app.find({ selector: 'button', name: 'Open the page again' });

  // When
  events.happen(new SignedIn());
  await app.find({ name: REPLY });

  // Then
  Screenshots.check({ 'hosts-chat-signed-in': await app.screenshot({ crops: [{ component: 'claude-input/components/message-list/components/turn', name: 'signed-in-line', of: [{ selector: 'p', pattern: /^Claude is signed in/ }] }] }) });
});

test("a container's menu removes the container, asking first", { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offlineHost(t);
  await app.hover({ selector: '[data-host-row]' });
  await app.click({ name: 'Container actions for build-box' });

  // When
  await app.click({ selector: '[role="menuitem"]', pattern: /^Remove container/ });
  await app.find({ name: 'Remove build-box?' });

  // Then
  Screenshots.check({ 'hosts-remove-asks': await app.screenshot({ crops: [{ component: '', name: 'remove-host-dialog-with-projects', of: [DIALOG] }] }) });
});

test('Remove forgets the container, with its projects and their sessions', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await offlineHost(t);
  await app.hover({ selector: '[data-host-row]' });
  await app.click({ name: 'Container actions for build-box' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Remove container/ });

  // When
  await app.click({ selector: 'button', name: 'Remove' });
  await app.waitUntilGone({ pattern: /build-box/ });

  // Then
  Screenshots.check({ 'hosts-removed': await app.screenshot() });
});

test('a page Claude made in a container shows in the side panel, read from there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await previewedChat(t);

  // When
  const page = await app.until("the page's HTML", `document.querySelector('aside iframe[title="Pricing page"]').srcdoc`);

  // Then
  assert.match(String(page), /A page on a mock host/);
});

test('Open in browser opens a page Claude made in a container', { timeout: TIMEOUT }, async (t) => {
  // Given
  const app = await previewedChat(t);

  // When
  await app.click({ name: 'Open in browser' });
  const line = await app.waitForPrinted(/Hidden, so not opening \/workspace/);

  // Then
  assert.match(line, /Hidden, so not opening \/workspace\/pricing\.html$/);
});
