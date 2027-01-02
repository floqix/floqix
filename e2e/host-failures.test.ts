// What the app says of a container or an SSH host when something goes wrong with it: as the user
// asked, every step that sets one up, signs Claude in there or updates it has a test in which it
// fails, to see the red ! it then gets, or the amber hand of one that waits for you to do
// something, with why and what to do about it. So has each thing that's checked of a host on its
// own page. How they look while nothing goes wrong is in hosts.test.ts.
// Docker, the remote host, the host server and the browser are mocks (--mock-hosts). A test has
// one fail in the words of the program that would (HeldEvents.fail), or gives the app a host whose
// address or hostname says what's wrong with it (see MockHosts and MockRemoteHost, in
// app/ui/src/). The tests in remote-hosts/ have most of this go wrong for real.
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import type { App } from './lib/app/app.ts';
import { AppFolders } from './lib/app-folders/appFolders.ts';
import { HeldEvents } from './lib/held-events/heldEvents.ts';
import type { AppOptions } from './lib/interfaces/AppOptions.ts';
import type { Crop } from './lib/interfaces/Crop.ts';
import type { ScreenshotsByName } from './lib/interfaces/ScreenshotsByName.ts';
import { ClaudeCodeDownloaded } from './lib/held-events/outside-events/claudeCodeDownloaded.ts';
import { ClaudeCodeSetUp } from './lib/held-events/outside-events/claudeCodeSetUp.ts';
import { CommandRan } from './lib/held-events/outside-events/commandRan.ts';
import { DockerRunning } from './lib/held-events/outside-events/dockerRunning.ts';
import { Downloaded } from './lib/held-events/outside-events/downloaded.ts';
import { InstallerDownloaded } from './lib/held-events/outside-events/installerDownloaded.ts';
import type { OutsideEvent } from './lib/held-events/outside-events/outsideEvent.ts';
import { Restarted } from './lib/held-events/outside-events/restarted.ts';
import { Started } from './lib/held-events/outside-events/started.ts';
import { Updated } from './lib/held-events/outside-events/updated.ts';
import { Screenshots } from './lib/screenshots/screenshots.ts';
import { SetupStepCrops } from './lib/setupStepCrops.ts';
import { Turn } from './lib/turn.ts';

const TIMEOUT = 300_000;

// The Advanced settings of a container, in the first step of setting it up, open.
const ADVANCED_SECTION = { selector: '[role="dialog"] li div:has(> button[aria-expanded])', pattern: /^Advanced/ };

const CLAUDE_SIGN_IN = { selector: 'div:has(> div[role="status"])', within: { selector: '[role="dialog"]' } };

const DIALOG = { selector: '[role="dialog"]' };

const HOST_SETUP_STEPS = { selector: '[role="dialog"] div:has(> ol:not(ol ol))' };

const SETUP_STEP_SUMMARY = { selector: 'div:has(> button[aria-expanded])' };

const STEP_LINE = { selector: 'div:has(> span > svg):has(> div > p)' };

// New project's row that adds a container or a host, and in the step it goes on to, the tiles
// that add a container and an SSH host. Each is named by its text, from its start.
const ADD_HOST_ROW = { selector: 'button', pattern: /^Add a container or host/ };
const CONTAINER_TILE = { selector: 'button', pattern: /^Container The app's container/ };
const SSH_HOST_TILE = { selector: 'button', pattern: /^SSH host A Linux host/ };

// In what adds either, the fields for the host's address and its port; the command to run there,
// which holds the app's own key and a one-time pairing code, both generated afresh in each test;
// and its Copy, once the app has the key, which says Copied for a moment.
const ADDRESS_FIELD = { selector: 'input', name: 'Hostname or IP address' };
const PORT_FIELD = { selector: 'input[inputmode="numeric"]' };
const COMMAND = { selector: 'code', pattern: /ssh-ed25519/ };
const COPY_BUTTON = { selector: 'button:enabled', name: 'Copy' };
const COPIED = { selector: 'button', name: 'Copied' };

// In what adds a container, what opens Advanced, and the field there for the folder to mount;
// and where the folders of these tests are, as the local machine's own system writes it. The
// mock has every folder there but one with missing in its path, and one with gone in it only
// until the container has it mounted (see MockLocalContainer, in app/ui/src/).
const ADVANCED = { selector: '[role="dialog"] button', pattern: /^Advanced/ };
const MOUNT_FIELD = { selector: 'input', name: 'Absolute path on the host' };
const LOCAL_FOLDERS = path.join(path.parse(os.tmpdir()).root, 'code');

// What tries a step again that failed; what signs Claude in, once it can be pressed; and the
// field for the code that Claude's page shows.
const TRY_AGAIN = { selector: 'button:enabled', name: 'Try again' };
const SIGN_IN_BUTTON = { selector: 'button:enabled', name: 'Sign in with your browser' };
const USE_CODE_BUTTON = { selector: 'button:enabled', name: 'Use a code instead' };
const CODE_FIELD = { selector: 'input', name: 'Paste the code' };

// The Hosts page's Update to on build-box, and the dialog's Update; and the version of the host
// server that the hosts start on, the first that updates itself (see
// ReachableMockHost.FIRST_TO_UPDATE_ITSELF in
// app/ui/src/lib/mock-hosts/reachableMockHost.main.ts).
const UPDATE_BUILD_BOX = { selector: 'button', name: 'Update build-box to 1.6.7' };
const UPDATE_BUTTON = { selector: '[role="dialog"] button', name: 'Update' };
const OLDER_VERSION = '1.6.5';

// A turn for the mock claude, in the chats and on the Hosts page, where the local machine's own
// host server is a mock with it.
const TURN = new Turn().thinking().reply('The site builds with Vite, into dist/.').lines;

// A step that a test has fail: what doesn't happen, and why, in the words of the program that
// says so; what the app says in the step's place, from its start; and the end of its screenshot's
// name.
type FailingStep = { event: OutsideEvent; why: string; says: RegExp; shows: string };

// The steps that get the app's container running on the local machine, once Docker answers.
const CONTAINER_STEPS: FailingStep[] = [
  {
    event: new Downloaded(),
    why: 'failed to resolve reference "ghcr.io/floqix/floqix:latest": failed to do request: Head "https://ghcr.io/v2/floqix/floqix/manifests/latest": dial tcp: lookup ghcr.io: no such host',
    says: /^The container's image didn't download/,
    shows: 'download-failed',
  },
  {
    event: new Started(),
    why: "docker: Error response from daemon: failed to set up container networking: network bridge not found\n\nRun 'docker run --help' for more information",
    says: /^The container didn't start/,
    shows: 'start-failed',
  },
];

// The steps that install Claude Code, once the app has looked for it.
const INSTALL_STEPS: FailingStep[] = [
  {
    event: new InstallerDownloaded(),
    why: 'curl: (6) Could not resolve host: claude.ai',
    says: /^Couldn't install Claude Code there: curl: \(6\) Could not resolve host: claude\.ai/,
    shows: 'installer-failed',
  },
  {
    event: new ClaudeCodeDownloaded(),
    why: 'curl: (6) Could not resolve host: downloads.claude.ai',
    says: /^Couldn't install Claude Code there: curl: \(6\) Could not resolve host: downloads\.claude\.ai/,
    shows: 'install-failed',
  },
  {
    event: new ClaudeCodeSetUp(),
    why: "ENOTDIR: not a directory, mkdir '/home/claude/.local/share/claude/versions'",
    says: /^Couldn't install Claude Code there: ENOTDIR/,
    shows: 'set-up-failed',
  },
];

// The kinds of host that take a command, each with the tile that adds one, and the start of its
// screenshots' names.
const REMOTE_KINDS = [
  { kind: 'a container on a remote host', tile: CONTAINER_TILE, shows: 'hosts-remote' },
  { kind: 'an SSH host', tile: SSH_HOST_TILE, shows: 'hosts-ssh' },
];

// What can keep the app from connecting to one, by the step it stops at: the host's address, with
// what's held back there; what the app says; and the end of its screenshot's name.
const CONNECTION_FAILURES: { what: string; address: string; held?: OutsideEvent[]; says: RegExp; shows: string }[] = [
  { what: "a hostname that can't be resolved", address: 'build-box.invalid', says: /^Couldn't resolve the hostname build-box\.invalid/, shows: 'unresolved' },
  { what: "a host that doesn't answer", address: '192.0.2.10', says: /^Still no answer from 192\.0\.2\.10/, shows: 'no-answer' },
  { what: 'a host where nothing is listening on the port', address: 'build-box', held: [new CommandRan()], says: /^Nothing is listening on port 2222 yet/, shows: 'not-listening' },
  { what: "another SSH server on the port, which refuses the app's key", address: 'lab-port-in-use', says: /^lab-port-in-use hasn't authorized the app's key/, shows: 'unauthorized' },
  { what: 'a pairing code that has expired', address: 'lab-code-expired', says: /^The one-time pairing code has expired/, shows: 'code-expired' },
  { what: 'a host server from a newer version of the app', address: '198.51.100.10', says: /on 198\.51\.100\.10 is from a newer version of Floqix/, shows: 'failed' },
];

// The screenshots with a step that gets a host's server running in a state the others don't show,
// each with the name of the crop that shows it.
const CROPS = new Map([
  ['hosts-start-failed', 'failed'],
  ['hosts-recreate', 'asks'],
  ['hosts-tried-again', 'done-open'],
  ['hosts-remote-unresolved', 'waits-on-you'],
  ['hosts-remote-no-answer', 'still-waiting'],
]);

// The crops of the other components that the screenshot called name shows in a state no other
// screenshot does.
const MORE_CROPS = new Map<string, Crop[]>([
  ['hosts-install-failed', [{ component: 'host-setup-steps', name: 'install-failed', of: [HOST_SETUP_STEPS] }, { component: '', name: 'step-line-found-with-command', of: [{ ...STEP_LINE, pattern: /^Looked for Claude Code/ }] }, { component: '', name: 'step-line-failed', of: [{ ...STEP_LINE, pattern: /^Couldn't install Claude Code there/ }] }, { component: '', name: 'step-status-icon-found-failed-pending', of: [{ selector: 'ol[aria-label="Installing Claude Code"]' }] }, { component: '', name: 'try-again', of: [TRY_AGAIN] }]],
  ['hosts-remote-failed', [{ component: 'host-setup-steps', name: 'remote-failed', of: [HOST_SETUP_STEPS] }]],
]);

// The crops of the screenshot called name, if it has any.
function cropsOf(name: string) {
  const crop = CROPS.get(name);
  return [...(crop === undefined ? [] : [SetupStepCrops.ofConnecting(crop)]), ...(MORE_CROPS.get(name) ?? [])];
}

// How a test starts the app: as AppOptions say, with the events of held held back until the test
// has them happen, and with each mock host on hostVersion of the host server, rather than the
// latest.
type HostOptions = AppOptions & { held?: OutsideEvent[]; hostVersion?: string };

// An app started with mocks of hosts, and what happens outside it.
async function hostsOn(t: TestContext, { held = [], hostVersion, ...options }: HostOptions = {}) {
  const folders = AppFolders.make(t);
  const events = new HeldEvents(folders, held);
  const args = hostVersion ? [...events.args, `--mock-host-version=${hostVersion}`] : events.args;
  const app = await folders.startApp({ args, ...options });
  return { app, events };
}

// The same, with New project open on what adds the kind of host that tile adds, which asks for
// the host's address, once the command to run there shows. That waits for the app to have
// generated its key, which can take seconds on a busy machine, and moves what's under it down.
async function adding(t: TestContext, tile: typeof CONTAINER_TILE, options: HostOptions = {}) {
  const { app, events } = await hostsOn(t, options);
  await app.click({ name: 'New project' });
  await app.click(ADD_HOST_ROW);
  await app.click(tile);
  await app.find(COMMAND);
  return { app, events };
}

// Enters address in app, as that of the host to add.
async function enterAddress(app: App, address: string) {
  await app.click(ADDRESS_FIELD);
  await app.type(address);
}

// Opens Advanced in app, where it adds a container, and enters folder as the one to mount.
async function enterFolder(app: App, folder: string) {
  await app.click(ADVANCED);
  await app.click(MOUNT_FIELD);
  await app.type(folder);
}

// The same as adding, with the host at address added, waiting for Claude to be signed in there.
async function added(t: TestContext, tile: typeof CONTAINER_TILE, address: string, options: HostOptions = {}) {
  const { app, events } = await adding(t, tile, options);
  await enterAddress(app, address);
  await app.find(SIGN_IN_BUTTON);
  return { app, events };
}

// An app with a container on the local machine where Claude Code couldn't be installed, as New
// project says, and what happens outside it.
async function containerWithoutClaude(t: TestContext) {
  const { app, events } = await adding(t, CONTAINER_TILE, { claude: [TURN] });
  for (const { event, why } of INSTALL_STEPS) events.fail(event, why);
  await enterAddress(app, 'localhost');
  await app.find(TRY_AGAIN);
  return { app, events };
}

// Closes New project, in app, once it has added a host.
async function closeNewProject(app: App) {
  await app.press('Escape');
  await app.waitUntilGone({ selector: '[role="dialog"]' });
}

// Opens the Hosts page from app's sidebar, and waits until the local machine has been checked,
// which it is as the page opens.
async function openHosts(app: App) {
  await app.click({ selector: 'nav button', pattern: /^Hosts/ });
  await app.find({ name: 'Healthy', within: { selector: 'tbody tr', pattern: /^Local machine/ } });
}

// Opens the own page of the host called name, in app, in a window high enough for the whole page.
async function openHostPage(app: App, name: string) {
  await openHosts(app);
  await app.resize(800, 880);
  await app.click({ selector: 'td button', name });
  await app.find({ selector: 'h1', name });
}

// Goes through steps, in app, each of which fails at first: takes its screenshot, named for the
// step after place, then has what failed there happen, and tries it again.
async function failAtEach(app: App, events: HeldEvents, steps: FailingStep[], place: string) {
  const screenshots: ScreenshotsByName = {};
  for (const { event, says, shows } of steps) {
    await app.find({ pattern: says });
    const name = `${place}-${shows}`;
    screenshots[name] = await app.screenshot({ crops: cropsOf(name) });
    events.happen(event);
    await app.click(TRY_AGAIN);
  }
  return screenshots;
}

test("an address that can't be a host's says so under it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await adding(t, CONTAINER_TILE);

  // When
  await enterAddress(app, 'build box');
  await app.find({ name: "build box isn't a valid hostname or IP address." });

  // Then
  Screenshots.check({ 'hosts-address-invalid': await app.screenshot({ mask: [COMMAND] }) });
});

test("a folder to mount whose path isn't absolute says so under it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await adding(t, CONTAINER_TILE);
  // High enough for all of the command, as its mask would cover the dialog's buttons otherwise.
  await app.resize(800, 760);

  // When
  await enterFolder(app, 'code/garden');
  await app.find({ pattern: /^Give the absolute path to the folder/ });

  // Then
  Screenshots.check({ 'hosts-folder-invalid': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'host-setup-steps', name: 'container-advanced-section-path-wrong', of: [ADVANCED_SECTION] }] }) });
});

test("a port that an SSH host's user can't listen on says so under it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await adding(t, SSH_HOST_TILE, { held: [new CommandRan()] });
  await enterAddress(app, 'build-box');

  // When
  // Twice, which selects the port there, for the one typed to take its place.
  await app.click(PORT_FIELD, { count: 2 });
  await app.type('22');
  await app.find({ pattern: /^The port must be a number from 1024 to 65535/ });

  // Then
  Screenshots.check({ 'hosts-ssh-port-invalid': await app.screenshot({ mask: [COMMAND] }) });
});

test("the command to run on a host is replaced by why the app has no SSH key for it, when it couldn't generate one", { timeout: TIMEOUT }, async (t) => {
  // Given
  // This folder has no programs in it, so no ssh-keygen.
  const { app } = await hostsOn(t, { path: import.meta.dirname });
  await app.click({ name: 'New project' });
  await app.click(ADD_HOST_ROW);

  // When
  await app.click(CONTAINER_TILE);
  await app.find({ pattern: /^ssh-keygen isn't installed/ });

  // Then
  Screenshots.check({ 'hosts-key-failed': await app.screenshot() });
});

test("on the local machine, Add a container says when Docker isn't running, and what to do about it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await adding(t, CONTAINER_TILE, { held: [new DockerRunning()] });
  // High enough for all four steps.
  await app.resize(800, 760);

  // When
  await enterAddress(app, 'localhost');
  await app.find({ name: "Docker isn't running" });

  // Then
  Screenshots.check({ 'hosts-docker-stopped': await app.screenshot({ crops: [{ component: 'host-setup-steps', name: 'local-docker-stopped', of: [HOST_SETUP_STEPS] }, { component: 'local-setup-steps', name: 'docker-stopped', of: [{ ...SETUP_STEP_SUMMARY, within: { selector: 'li:has(> div > h3)', pattern: /Start the container/ } }] }, { component: 'claude-sign-in-panel', name: 'waiting-for-install', of: [CLAUDE_SIGN_IN] }, { component: '', name: 'step-line-needs', of: [{ ...STEP_LINE, pattern: /^Docker isn't running/ }] }, { component: '', name: 'step-status-icon-needs', of: [{ ...STEP_LINE, pattern: /^Docker isn't running/ }] }] }) });
});

test('each step that sets up a container on the local machine says why it failed, and Try again goes on from there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const steps = [...CONTAINER_STEPS, ...INSTALL_STEPS];
  const { app, events } = await adding(t, CONTAINER_TILE);
  // High enough for the dialog at its tallest.
  await app.resize(800, 960);
  for (const { event, why } of steps) events.fail(event, why);

  // When
  await enterAddress(app, 'localhost');
  const failed = await failAtEach(app, events, steps, 'hosts');
  await app.find(SIGN_IN_BUTTON);
  // Opens the steps, all done now.
  await app.click({ selector: 'button', pattern: /^3 steps done/ });
  await app.click({ selector: 'button', pattern: /^4 steps done/ });

  // Then
  Screenshots.check({ ...failed, 'hosts-tried-again': await app.screenshot({ crops: cropsOf('hosts-tried-again') }) });
});

test("a folder to mount that isn't there stops a container on the local machine before it starts, and another goes on from there", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await adding(t, CONTAINER_TILE);
  // High enough for the dialog at its tallest.
  await app.resize(800, 760);
  await enterFolder(app, path.join(LOCAL_FOLDERS, 'missing'));

  // When
  await enterAddress(app, 'localhost');
  await app.find({ pattern: /^There's no folder at/ });
  const missing = await app.screenshot({ crops: [{ component: 'local-setup-steps', name: 'folder-not-there', of: [{ selector: 'button', name: '1 of 4 steps done' }, { ...STEP_LINE, pattern: /^There's no folder at/ }] }] });
  // The path is shorter than its field, so a click in the field's middle goes to its end.
  await app.click(MOUNT_FIELD);
  for (const _letter of 'missing') await app.press('Backspace');
  await app.type('garden');
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-folder-not-there': missing });
});

test("a container that's on the local machine already, without the folder to mount, is recreated with it once you say so", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await added(t, CONTAINER_TILE, 'localhost');
  await closeNewProject(app);
  await app.click({ name: 'New project' });
  await app.click(ADD_HOST_ROW);
  await app.click(CONTAINER_TILE);
  // High enough for the dialog at its tallest.
  await app.resize(800, 760);
  await enterFolder(app, path.join(LOCAL_FOLDERS, 'garden'));

  // When
  await enterAddress(app, 'localhost');
  await app.find({ name: "The container doesn't have the folder mounted" });
  const asks = await app.screenshot({ crops: cropsOf('hosts-recreate') });
  await app.click({ selector: 'button', name: 'Recreate the container' });
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-recreate': asks });
});

for (const { kind, tile, shows: start } of REMOTE_KINDS) {
  for (const { what, address, held, says, shows } of CONNECTION_FAILURES) {
    test(`adding ${kind} stops at ${what}, and says so`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const { app } = await adding(t, tile, { held });
      // High enough for all four steps.
      await app.resize(800, 960);
      // The app says that something may be in the way only minutes after you've copied the
      // command, as it takes a while to run.
      await app.shortenLongWaits();
      await app.click(COPY_BUTTON);
      await app.waitUntilGone(COPIED);

      // When
      await enterAddress(app, address);
      await app.find({ pattern: says });

      // Then
      const name = `${start}-${shows}`;
      Screenshots.check({ [name]: await app.screenshot({ mask: [COMMAND], crops: cropsOf(name) }) });
    });
  }
}

test("Install Claude Code fails at its first step when claude on the host can't be asked whether it's signed in", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await adding(t, SSH_HOST_TILE);
  await app.resize(800, 960);

  // When
  await enterAddress(app, 'lab-crashing-claude');
  await app.find({ pattern: /^Couldn't ask claude there whether it's signed in/ });

  // Then
  Screenshots.check({ 'hosts-look-failed': await app.screenshot({ mask: [COMMAND] }) });
});

test("a code that isn't whole says so, and asks for it again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await added(t, CONTAINER_TILE, 'localhost');
  await app.click(USE_CODE_BUTTON);

  // When
  await app.click(CODE_FIELD);
  await app.type('the-start-of-a-code');
  await app.press('Enter');
  await app.find({ pattern: /That doesn't look like the full code/ });

  // Then
  Screenshots.check({ 'hosts-code-in-part': await app.screenshot() });
});

test("a code that Claude doesn't accept says why, with both ways to sign in again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await added(t, CONTAINER_TILE, 'localhost');
  await app.click(USE_CODE_BUTTON);

  // When
  await app.click(CODE_FIELD);
  await app.type('wrong#code');
  await app.press('Enter');
  await app.find({ pattern: /That code wasn't accepted/ });
  await app.find(SIGN_IN_BUTTON);

  // Then
  Screenshots.check({ 'hosts-code-rejected': await app.screenshot({ crops: [{ component: 'host-setup-steps', name: 'code-rejected', of: [HOST_SETUP_STEPS] }, { component: 'claude-sign-in-panel', name: 'code-rejected', of: [CLAUDE_SIGN_IN] }] }) });
});

test("a chat's card says why it couldn't install Claude Code in the container, with Try again", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await containerWithoutClaude(t);
  await app.click({ selector: 'button', name: 'Sign in later' });
  await app.click({ name: 'My project' });
  await app.type('Site');
  await app.click({ selector: 'button', name: 'Create project' });
  await app.click({ selector: 'main button', name: 'New session' });
  await app.send('How does the site build?');

  // When
  await app.click({ selector: 'button:enabled', name: 'Install Claude Code' });
  await app.find(TRY_AGAIN);

  // Then
  Screenshots.check({ 'hosts-chat-install-failed': await app.screenshot() });
});

test('each step that updates the container on the local machine says why it failed, and Try again goes on from there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await added(t, CONTAINER_TILE, 'localhost', { claude: [TURN], hostVersion: OLDER_VERSION });
  await closeNewProject(app);
  await openHosts(app);
  for (const { event, why } of CONTAINER_STEPS) events.fail(event, why);
  await app.click({ selector: 'button', name: 'Update localhost to 1.6.7' });

  // When
  await app.click(UPDATE_BUTTON);
  const failed = await failAtEach(app, events, CONTAINER_STEPS, 'hosts-page-update');
  await app.find({ name: 'localhost is up to date' });

  // Then
  Screenshots.check(failed);
});

test('the container on the local machine is left as it is when the folder it has mounted is gone as you update it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await adding(t, CONTAINER_TILE, { claude: [TURN], hostVersion: OLDER_VERSION });
  await enterFolder(app, path.join(LOCAL_FOLDERS, 'gone'));
  await enterAddress(app, 'localhost');
  await app.find(SIGN_IN_BUTTON);
  await closeNewProject(app);
  await openHosts(app);
  await app.click({ selector: 'button', name: 'Update localhost to 1.6.7' });

  // When
  await app.click(UPDATE_BUTTON);
  await app.find({ pattern: /^There's no folder at/ });

  // Then
  Screenshots.check({ 'hosts-page-update-folder-gone': await app.screenshot({ crops: [{ component: 'hosts-page/components/update-host-dialog', name: 'local-folder-gone', of: [DIALOG] }] }) });
});

test("a container on a remote host that couldn't update itself says why, with the command that updates it instead", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app, events } = await added(t, CONTAINER_TILE, 'build-box', { claude: [TURN], hostVersion: OLDER_VERSION });
  await closeNewProject(app);
  await openHosts(app);
  events.fail(new Updated(), "Couldn't download the latest version of the host server: curl: (6) Could not resolve host: floqix.com");
  await app.click(UPDATE_BUILD_BOX);

  // When
  await app.click(UPDATE_BUTTON);
  await app.find(COMMAND);

  // Then
  Screenshots.check({ 'hosts-page-update-failed': await app.screenshot({ mask: [COMMAND], crops: [{ component: 'hosts-page/components/update-host-dialog', name: 'in-place-failed', of: [DIALOG] }, { component: '', name: 'try-again-with-fix', of: [{ selector: 'p', pattern: /^Couldn't download the latest version/ }, TRY_AGAIN] }] }) });
});

test("an SSH host that hasn't come back from the restart that ends its update says so, with the command that updates it instead", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await added(t, SSH_HOST_TILE, 'build-box', { claude: [TURN], hostVersion: OLDER_VERSION, held: [new Restarted()] });
  await closeNewProject(app);
  await openHosts(app);
  await app.shortenLongWaits();
  await app.click(UPDATE_BUILD_BOX);

  // When
  await app.click(UPDATE_BUTTON);
  await app.find({ name: 'Still no answer from build-box' });
  await app.find(COMMAND);
  // The app tries it again every few seconds, and from then on waits for an answer.
  await app.find({ name: 'Connecting', within: { selector: 'tbody tr', pattern: /^build-box/ } });

  // Then
  Screenshots.check({ 'hosts-page-update-overdue': await app.screenshot({ mask: [COMMAND] }) });
});

test("a container's own page says when Claude Code isn't installed in it, with Reconnect, which installs it", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await containerWithoutClaude(t);
  await closeNewProject(app);

  // When
  await openHostPage(app, 'localhost');
  await app.find({ name: 'Not installed' });

  // Then
  Screenshots.check({ 'host-page-no-claude-code': await app.screenshot() });
});

test("an SSH host's own page says when Claude can't reach Anthropic from there, and when it's low on memory", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await added(t, SSH_HOST_TILE, 'lab-no-internet-low-memory', { claude: [TURN] });
  await app.click(SIGN_IN_BUTTON);
  await app.find({ name: 'Claude is signed in as you@example.com.' });
  await closeNewProject(app);

  // When
  await openHostPage(app, 'lab-no-internet-low-memory');
  await app.find({ pattern: /^Couldn't connect to api\.anthropic\.com/ });

  // Then
  Screenshots.check({ 'host-page-no-internet': await app.screenshot() });
});

test("an SSH host's own page says when programs there don't exit, nor claude answer", { timeout: TIMEOUT }, async (t) => {
  // Given
  const { app } = await added(t, SSH_HOST_TILE, 'lab-hanging', { claude: [TURN] });
  await closeNewProject(app);

  // When
  await openHostPage(app, 'lab-hanging');
  await app.find({ pattern: /^A program didn't exit/ });

  // Then
  Screenshots.check({ 'host-page-hanging': await app.screenshot() });
});
