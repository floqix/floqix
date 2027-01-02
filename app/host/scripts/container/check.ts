// Builds the container's image and checks it end to end, with Docker (see "Checking a
// change" in CLAUDE.md, beside scripts/): the host server runs in it, and installs Claude
// Code, which isn't in the image, when the app asks, with Anthropic's own installer. The
// claude user installs a package with sudo, the server runs claude for a connection, keeps
// it running through a dropped connection and catches the next one up, ends each claude
// when the container stops, and keeps its records, Claude's sign-in and the claude user's
// home folder, with Claude Code in it, when the container is recreated. As claude signs
// in, the server has the app open its page, and brings the browser back to claude. Asked to,
// the server updates itself to a newer version in place, in the same container.
// host-server setup sets a host up as the app's command runs it, the app's key logs in to
// the container's SSH server, to the host server alone, and the host proves the one-time
// pairing code the command piped setup, once. Setup mounts a folder of the host's in the
// container, where git trusts what's in it, and leaves the container alone when it can't.
//
// The image, the containers and their volumes are named for this run (floqix-check-…),
// and go when it ends, as long as it isn't killed: what the check makes itself is
// labelled, and what setup makes is named after it. `--clean` removes what checks that
// were killed left behind, and what any check that's running has made, so run it only
// when no other check runs.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CopyHash } from '../../src/copy-hash/copyHash.ts';
import { PairingCode } from '../../src/pairing-code/pairingCode.ts';
import { Protocol } from '../../src/protocol/protocol.ts';
import type { FolderCopy } from '../../src/protocol/interfaces/FolderCopy.ts';
import type { ProcessEvent } from '../../src/protocol/interfaces/ProcessEvent.ts';
import { Wait } from '../../src/test-helpers/wait.ts';
import { CheckContainer } from './check-container/checkContainer.ts';
import type { ContainerConnection } from './check-container/containerConnection.ts';
import { CheckArchive } from '../lib/checkArchive.ts';
import { CheckResources } from '../lib/checkResources.ts';
import { CheckStep } from '../lib/checkStep.ts';
import { DockerCli } from '../lib/dockerCli.ts';
import { ProcessOutput } from './process-output/processOutput.ts';
import { SetupCommand } from './setup-command/setupCommand.ts';
import { SshClient } from '../lib/sshClient.ts';

// The folder the image builds from, app/host/, which scripts/ is in, and its Dockerfile there.
const HOST_FOLDER = fileURLToPath(new URL('../..', import.meta.url));
const DOCKERFILE = path.join(HOST_FOLDER, 'packaging', 'container', 'Dockerfile');
const NAME = CheckResources.newName();

// How the app starts claude (see TabClaude in the app's tabClaude.main.ts), and a
// message for it, as a line of stream-json.
const APP_ARGS = ['-p', '--input-format', 'stream-json', '--output-format', 'stream-json', '--verbose', '--replay-user-messages'];
const MESSAGE = `${JSON.stringify({ type: 'user', message: { role: 'user', content: 'hi' } })}\n`;

// What the app asks claude for the slash commands it has, its skills among them, which claude
// answers without calling the model; and a plugin with one skill, as the app gives claude its
// own.
const INITIALIZE = `${JSON.stringify({ type: 'control_request', request_id: 'commands', request: { subtype: 'initialize' } })}\n`;
const PLUGIN = {
  '.claude-plugin/plugin.json': JSON.stringify({ name: 'check', description: 'A plugin for the check.' }),
  'skills/hello/SKILL.md': '---\nname: hello\ndescription: A skill for the check.\n---\n\nSay hi.\n',
};

// A file of a copy that the app sends (see CopiedFile), and a skill, a plugin with a skill and an MCP
// server, for a claude of the project in /workspace to start with; and what the app asks claude for the
// MCP servers it has, which it answers without calling the model either.
function fileOf(at: string, text: string) {
  return { path: at, data: Buffer.from(text).toString('base64'), executable: false };
}
const COPIES = {
  skills: [{ name: 'greet', files: [fileOf('SKILL.md', '---\nname: greet\ndescription: A copy for the check.\n---\n\nSay hi.\n')] }],
  plugins: [{ name: 'review@acme', files: [fileOf('.claude-plugin/plugin.json', JSON.stringify({ name: 'review' })), fileOf('skills/critic/SKILL.md', '---\nname: critic\ndescription: A copy too.\n---\n\nSay no.\n')] }],
  mcpServers: [{ name: 'notes', config: { command: 'node', args: ['--version'] } }],
};
const LIST_MCP_SERVERS = `${JSON.stringify({ type: 'control_request', request_id: 'servers', request: { subtype: 'mcp_status' } })}\n`;

// The app's container on a host, as host-server setup creates it from the app's command
// (see SetupCommand), and one from before, as the docker run in CLAUDE.md creates it, for
// setup to recreate, each named after this run's. The check's own container logs in to them
// over SSH (see SshClient).
const SETUP_CONTAINER = `${NAME}-ssh`;
const OLD_CONTAINER = `${NAME}-old`;

// The version that copy, of a skill or a plugin, is (see CopyVersion).
function versionOf({ name, files }: FolderCopy) {
  return { name, hash: CopyHash.ofFiles(files) };
}

// Which of COPIES the claude that has just started as the process called name has, by their names: the
// skill, the plugin's skill and the MCP server.
async function loadedBy(app: ContainerConnection, name: string) {
  await app.request('write', { process: name, input: 1, data: INITIALIZE });
  await app.request('write', { process: name, input: 2, data: LIST_MCP_SERVERS });
  await app.until((events) => ProcessOutput.mcpServers(events).length > 0, 60000);
  const has = [...ProcessOutput.commands(app.events), ...ProcessOutput.mcpServers(app.events)];
  return has.filter((each) => ['greet', 'review:critic', 'notes'].includes(each)).sort();
}

// Ends that claude, and has the host server forget it, which leaves none of its files.
async function forget(app: ContainerConnection, name: string) {
  await app.request('end', { process: name, input: 3 });
  await app.untilEnded(60000);
  await app.request('forget', { process: name });
  assert.ok(!DockerCli.run(['exec', NAME, 'ls', '/var/lib/host-server']).split('\n').some((file) => file.startsWith(`${name}.`)));
}

// The port container's SSH server is published on.
function publishedPort(container: string) {
  return DockerCli.run(['port', container, '2222/tcp']).split('\n')[0]?.split(':').pop()?.trim() ?? '';
}

// Which container is called name now, by its ID, and whether it's running.
function stateOf(name: string) {
  return DockerCli.run(['inspect', '-f', '{{.Id}} {{.State.Running}}', name]).trim();
}

async function main() {
  const container = new CheckContainer(NAME);
  const client = new SshClient(NAME);
  // The events of the process the first connection followed, which a later one gets too.
  let first: ProcessEvent[] = [];

  await CheckStep.run('builds the image', () => {
    const build = spawnSync('docker', ['build', '--label', CheckResources.labelOf(NAME), '-t', NAME, '-f', DOCKERFILE, HOST_FOLDER], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    if (build.error) throw new Error(`Couldn't run docker: ${build.error.message}`);
    if (build.status !== 0) throw new Error(`docker build failed:\n${`${build.stdout}${build.stderr}`.trim().split('\n').slice(-30).join('\n')}`);
  });

  await CheckStep.run('starts the host server as the container’s main program, as the claude user', async () => {
    container.createVolumes();
    await container.start();
    assert.equal(DockerCli.run(['exec', NAME, 'cat', '/proc/1/cmdline']).split('\0').join(' ').trim(), 'tini -- host-server');
    assert.match(DockerCli.run(['exec', NAME, 'grep', '^Uid:', '/proc/1/status']), /^Uid:\s+1000\s/);
    // A setting kept in the claude user's home folder, which the last check finds again.
    DockerCli.run(['exec', NAME, 'git', 'config', '--global', 'user.name', 'Check']);
  });

  await CheckStep.run('has no Claude Code, which a claude it’s asked to start says', async () => {
    assert.equal(DockerCli.run(['exec', NAME, 'sh', '-c', 'command -v claude || echo none']).trim(), 'none');
    const app = await container.connect();
    await app.request('start', { process: 'missing', args: ['--version'] });
    await app.untilEnded(10000);
    const [error] = app.events;
    assert.ok(error !== undefined && Protocol.isError(error) && error.code === 'ENOENT', JSON.stringify(app.events));
    await app.request('forget', { process: 'missing' });
    await app.close();
  });

  await CheckStep.run('installs Claude Code with Anthropic’s installer when the app asks', async () => {
    const app = await container.connect();
    await app.request('install', { process: 'installing' });
    await app.untilEnded(300000);
    const exit = app.exitEvent();
    assert.ok(exit?.type === 'exit' && exit.code === 0, `${ProcessOutput.stdoutOf(app.events)}${ProcessOutput.stderrOf(app.events)}`);
    await app.request('forget', { process: 'installing' });
    await app.close();
  });

  await CheckStep.run('has Claude Code then, which says it isn’t signed in', () => {
    assert.match(DockerCli.run(['exec', NAME, 'claude', '--version']), /\d+\.\d+\.\d+ \(Claude Code\)/);
    assert.equal(DockerCli.run(['exec', NAME, 'id', '-un']).trim(), 'claude');
    const asked = spawnSync('docker', ['exec', NAME, 'claude', '-p', 'hi'], { encoding: 'utf8' });
    assert.equal(asked.status, 1);
    assert.match(asked.stdout, /Not logged in/);
  });

  await CheckStep.run('checks its own health, which only claude fails, as it isn’t signed in', async () => {
    const app = await container.connect();
    const { report } = await app.request('health', { now: true });
    const found = report?.results?.map(({ check, problem }) => `${check}: ${problem ?? 'passes'}`);
    assert.deepEqual([report?.failed, found], [['claude'], ['process: passes', 'disk: passes', 'memory: passes', 'claude-code: passes', 'sign-in: signed-out']]);
    assert.match(DockerCli.run(['logs', NAME]), /the health check sign-in failed: claude isn't signed in$/m);
    await app.close();
  });

  await CheckStep.run('lets the claude user install a package, as root with sudo, without a password', () => {
    DockerCli.run(['exec', NAME, 'sh', '-c', 'sudo -n apt-get update && sudo -n apt-get install -y tree']);
    assert.match(DockerCli.run(['exec', NAME, 'tree', '--version']), /^tree v\d/);
  });

  await CheckStep.run('shows claude’s screen in a terminal', () => {
    const screen = DockerCli.run(['exec', '-e', 'TERM=xterm-256color', NAME, 'script', '-qc', 'timeout --foreground 10 claude', '/dev/null'], { mayFail: true });
    assert.match(screen.replace(/\x1b\[[0-9;?<>=]*[a-zA-Z~]/g, '').replace(/\s+/g, ''), /WelcometoClaudeCode/);
  });

  await CheckStep.run('runs claude for a connection, and sends what it does', async () => {
    const app = await container.connect();
    assert.deepEqual(await app.request('start', { process: 'once', args: ['-p', 'hi'], cwd: '/workspace' }), { seq: 0, input: 0, running: true });
    await app.request('end', { process: 'once', input: 1 });
    await app.untilEnded(60000);
    assert.match(ProcessOutput.stdoutOf(app.events), /Not logged in/);
    const exit = app.exitEvent();
    assert.ok(exit?.type === 'exit' && exit.code === 1, JSON.stringify(exit));
    first = [...app.events];
    await app.close();
  });

  await CheckStep.run('sends another connection those events again', async () => {
    const again = await container.connect();
    await again.request('attach', { process: 'once', after: 0 });
    await again.until((events) => events.length === first.length, 10000);
    assert.deepEqual(again.events, first);
    await again.close();
  });

  await CheckStep.run('keeps claude running through a dropped connection, and catches the next one up', async () => {
    const dropped = await container.connect();
    await dropped.request('start', { process: 'chat', args: APP_ARGS, cwd: '/workspace' });
    await dropped.drop();

    const app = await container.connect();
    const { processes } = await app.request('list', {});
    assert.equal(processes.find((each) => each.process === 'chat')?.running, true);
    await app.request('write', { process: 'chat', input: 1, data: MESSAGE, message: true });
    // Sent again, as the app sends what it isn't sure arrived, and taken once.
    await app.request('write', { process: 'chat', input: 1, data: MESSAGE, message: true });
    await app.request('attach', { process: 'chat', after: 0 });
    await app.until((events) => ProcessOutput.messages(events).some((message) => message.type === 'result'), 60000);
    await app.request('end', { process: 'chat', input: 2 });
    await app.untilEnded(60000);
    const said = ProcessOutput.messages(app.events);
    assert.ok(said.some((message) => message.type === 'system' && message.subtype === 'init'), 'claude never started its turn');
    assert.equal(said.filter((message) => message.type === 'user' && message.message?.content === 'hi').length, 1);
    await app.close();
  });

  await CheckStep.run('has claude say its session’s state, for the host server to publish', async () => {
    const app = await container.connect();
    // The one of the step before, which answered one message and has ended.
    await app.request('attach', { process: 'chat', after: 0 });
    await app.untilEnded(10000);
    assert.deepEqual(ProcessOutput.states(app.events), ['running', 'idle']);
    await app.close();
  });

  await CheckStep.run('lists the events that its event bus received, the message and each state of its session', async () => {
    const app = await container.connect();
    const { list } = await app.request('busEvents', { limit: 100 });
    // Those of the same claude, the last first.
    const events = list?.events.filter(({ metadata }) => metadata.process === 'chat').map(({ type, metadata }) => metadata.state ?? type);
    assert.deepEqual(events, ['exited', 'idle', 'running', 'MessageReceivedEvent']);
    await app.close();
  });

  await CheckStep.run('starts claude with the plugin the app gives it, and deletes the plugin with the process', async () => {
    const app = await container.connect();
    await app.request('start', { process: 'plugin', args: APP_ARGS, cwd: '/workspace', plugin: PLUGIN });
    await app.request('write', { process: 'plugin', input: 1, data: INITIALIZE });
    await app.until((events) => ProcessOutput.commands(events).length > 0, 60000);
    assert.ok(ProcessOutput.commands(app.events).includes('check:hello'), ProcessOutput.commands(app.events).join(', '));
    await app.request('end', { process: 'plugin', input: 2 });
    await app.untilEnded(60000);
    await app.request('forget', { process: 'plugin' });
    assert.doesNotMatch(DockerCli.run(['exec', NAME, 'ls', '/var/lib/host-server']), /^plugin\./m);
    await app.close();
  });

  await CheckStep.run('starts claude with your skills, plugins and MCP servers, and writes nothing in the project’s folder', async () => {
    const app = await container.connect();
    const [skills, plugins] = [COPIES.skills.map(versionOf), COPIES.plugins.map(versionOf)];
    assert.deepEqual(await app.request('missingCopies', { copies: [...skills, ...plugins] }), { missing: [...skills, ...plugins] });
    for (const copy of [...COPIES.skills, ...COPIES.plugins]) await app.request('writeCopy', copy);
    assert.deepEqual(await app.request('missingCopies', { copies: [...skills, ...plugins] }), { missing: [] });
    await app.request('start', { process: 'customized', args: APP_ARGS, cwd: '/workspace', customizations: { folder: '/workspace', skills, plugins, mcpServers: COPIES.mcpServers } });
    assert.deepEqual(await loadedBy(app, 'customized'), ['greet', 'notes', 'review:critic']);
    await forget(app, 'customized');
    assert.doesNotMatch(DockerCli.run(['exec', NAME, 'ls', '-A', '/workspace']), /^\.floqix$/m);
    assert.equal(DockerCli.run(['exec', NAME, 'stat', '-c', '%U %a', '/home/claude/.floqix/copies']).trim(), 'claude 700');
    await app.close();
  });

  await CheckStep.run('starts claude with the copies that an app from before keeps in the project’s .floqix folder, and clears that folder', async () => {
    const app = await container.connect();
    const project = { folder: '/workspace', app: 'check' };
    await app.request('copyToFloqixFolder', { ...project, ...COPIES });
    await app.request('start', { process: 'copies', args: APP_ARGS, cwd: project.folder, copies: { ...project, projectId: 1, skills: ['greet'], plugins: ['review@acme'], mcpServers: ['notes'] } });
    assert.deepEqual(await loadedBy(app, 'copies'), ['greet', 'notes', 'review:critic']);
    // The plugin stays for as long as that claude runs.
    await app.request('removeFromFloqixFolder', { ...project, ids: ['skills/greet', 'plugins/review@acme', 'mcpServers/notes'] });
    assert.deepEqual(await app.request('floqixFolder', project), { skills: [], plugins: ['review@acme'], mcpServers: [] });
    await forget(app, 'copies');
    await app.request('clearFloqixFolder', project);
    assert.doesNotMatch(DockerCli.run(['exec', NAME, 'ls', '-A', '/workspace']), /^\.floqix$/m);
    await app.close();
  });

  await CheckStep.run('has the app open claude’s sign-in page, and brings the browser back to claude', async () => {
    const app = await container.connect();
    const started = await app.request('start', { process: 'signing-in', args: ['auth', 'login'], cwd: '/workspace', links: true });
    assert.equal(started.links, true);
    await app.until((events) => ProcessOutput.pages(events).length > 0, 60000);
    const page = new URL(ProcessOutput.pages(app.events)[0]);
    assert.equal(page.protocol, 'https:');
    const callback = new URL(page.searchParams.get('redirect_uri') ?? '');
    assert.match(callback.href, /^http:\/\/localhost:\d+\/callback$/);
    // A made-up code, which claude rejects without signing anyone in, so what this checks
    // is that the callback gets to claude, and claude's response to the browser.
    callback.search = 'code=made-up&state=made-up';
    const response = await app.request('visit', { process: 'signing-in', url: callback.href });
    assert.equal(response.status, 400, JSON.stringify(response));
    await app.request('kill', { process: 'signing-in' });
    await app.untilEnded(60000);
    await app.request('forget', { process: 'signing-in' });
    await app.close();
  });

  await CheckStep.run('passes the host server’s tests in the container', () => {
    DockerCli.run(['exec', NAME, 'sh', '-c', 'cd /opt/host-server && node --test "src/**/*.test.ts"']);
  });

  // The SSH server's host key, from the line setup printed, and two apps' keys.
  let hostKey = '';
  let keyA = '';
  let keyB = '';

  await CheckStep.run('sets a host up with host-server setup, as the app’s command does', () => {
    keyA = client.generateAppKey('/tmp/app_a');
    keyB = client.generateAppKey('/tmp/app_b');
    const ran = SetupCommand.run(NAME, keyA, SETUP_CONTAINER);
    assert.equal(ran.status, 0, ran.printed);
    const line = ran.printed.split('\n').find((each) => each.startsWith('claude@')) ?? '';
    const port = publishedPort(SETUP_CONTAINER);
    assert.match(line, new RegExp(`^claude@check-host:${port}(,\\S+:${port})? ssh-ed25519 [A-Za-z0-9+/]+=*$`), ran.printed);
    hostKey = line.split(' ').slice(1).join(' ');
    assert.equal(DockerCli.run(['exec', SETUP_CONTAINER, 'cut', '-d', ' ', '-f', '1,2', '/var/lib/host-server/ssh/host_ed25519_key.pub']).trim(), hostKey);
    assert.equal(DockerCli.run(['inspect', '-f', '{{.HostConfig.RestartPolicy.Name}}', SETUP_CONTAINER]).trim(), 'unless-stopped');
    assert.match(DockerCli.run(['exec', SETUP_CONTAINER, 'sh', '-c', "ps -eo user=,args= | grep '[s]shd -D'"]), /^claude\s/);
    // A container created with Docker's no-new-privileges couldn't use sudo.
    assert.equal(DockerCli.run(['exec', SETUP_CONTAINER, 'sudo', '-n', 'id', '-u']).trim(), '0');
  });

  await CheckStep.run('logs the app in over SSH with its key, to the host server alone', () => {
    const hello = client.logIn(SETUP_CONTAINER, hostKey, '/tmp/app_a');
    assert.equal(hello.status, 0, hello.stderr);
    assert.deepEqual(JSON.parse(hello.stdout.split('\n')[0] ?? ''), { id: 1, result: { protocol: Protocol.VERSION, version: '', loadsCopies: true, updatesItself: true } });
    const command = client.logIn(SETUP_CONTAINER, hostKey, '/tmp/app_a', { command: ['id'], input: '' });
    assert.doesNotMatch(command.stdout, /uid=/);
    assert.match(command.stderr, /This is Floqix's container, not an SSH host/);
    // Apps from before the container had the floqix user log in as claude.
    const older = client.logIn(SETUP_CONTAINER, hostKey, '/tmp/app_a', { user: 'claude' });
    assert.equal(older.status, 0, older.stderr);
    const forward = client.logIn(SETUP_CONTAINER, hostKey, '/tmp/app_a', { extra: ['-W', 'localhost:22'], input: '' });
    assert.equal(forward.status, 255, forward.stderr);
    assert.match(client.logIn(SETUP_CONTAINER, hostKey, '/tmp/app_b').stderr, /Permission denied \(publickey\)/);
    assert.match(client.logIn(SETUP_CONTAINER, hostKey, '/tmp/app_a', { user: 'root' }).stderr, /Permission denied/);
  });

  await CheckStep.run('keeps the container when setup runs again, and authorizes a second app’s key', () => {
    const id = DockerCli.run(['inspect', '-f', '{{.Id}}', SETUP_CONTAINER]).trim();
    for (const key of [keyA, keyB]) assert.equal(SetupCommand.run(NAME, key, SETUP_CONTAINER).status, 0);
    assert.equal(DockerCli.run(['inspect', '-f', '{{.Id}}', SETUP_CONTAINER]).trim(), id);
    assert.equal(DockerCli.run(['exec', SETUP_CONTAINER, 'grep', '-c', 'floqix-app', '/var/lib/host-server/ssh/authorized_keys']).trim(), '2');
    for (const file of ['/tmp/app_a', '/tmp/app_b']) assert.equal(client.logIn(SETUP_CONTAINER, hostKey, file).status, 0, file);
  });

  await CheckStep.run('pairs with an app whose command pipes setup a one-time pairing code, which the host proves once', () => {
    const keyC = client.generateAppKey('/tmp/app_c');
    const code = randomBytes(16).toString('hex');
    const ran = SetupCommand.run(NAME, keyC, SETUP_CONTAINER, { code });
    assert.equal(ran.status, 0, ran.printed);
    assert.match(ran.printed, /container is ready\. The app connects to the Floqix server on port \d+/);
    assert.doesNotMatch(ran.printed, /claude@/);
    const paired = client.pair(SETUP_CONTAINER, '/tmp/app_c', keyC);
    assert.equal(paired.shown, hostKey);
    assert.deepEqual(paired.answer, { id: 2, result: { proof: PairingCode.proofOf(code, paired.nonce, hostKey), user: 'claude' } });
    const again = client.pair(SETUP_CONTAINER, '/tmp/app_c', keyC);
    assert.match(JSON.stringify(again.answer), /No pairing code is kept for this key/);
  });

  await CheckStep.run('recreates a container from before, with its volumes and environment variables, or leaves it as it was when the port is already in use', () => {
    DockerCli.run(['run', '-d', '--name', OLD_CONTAINER, '--restart', 'unless-stopped', '-e', 'CLAUDE_CODE_OAUTH_TOKEN=check-token', '-v', `${OLD_CONTAINER}-workspace:/workspace`, NAME]);
    DockerCli.run(['exec', OLD_CONTAINER, 'sh', '-c', 'echo kept > /workspace/marker']);
    const old = DockerCli.run(['inspect', '-f', '{{.Id}}', OLD_CONTAINER]).trim();
    const inUse = publishedPort(SETUP_CONTAINER);
    const refused = SetupCommand.run(NAME, keyA, OLD_CONTAINER, { port: inUse });
    assert.equal(refused.status, 1, refused.printed);
    assert.match(refused.printed, new RegExp(`Port ${inUse} is already in use`));
    assert.equal(DockerCli.run(['inspect', '-f', '{{.Id}} {{.State.Running}}', OLD_CONTAINER]).trim(), `${old} true`);
    const made = SetupCommand.run(NAME, keyA, OLD_CONTAINER);
    assert.equal(made.status, 0, made.printed);
    assert.notEqual(DockerCli.run(['inspect', '-f', '{{.Id}}', OLD_CONTAINER]).trim(), old);
    assert.match(DockerCli.run(['inspect', '-f', '{{range .Config.Env}}{{println .}}{{end}}', OLD_CONTAINER]), /^CLAUDE_CODE_OAUTH_TOKEN=check-token$/m);
    assert.equal(DockerCli.run(['exec', OLD_CONTAINER, 'cat', '/workspace/marker']).trim(), 'kept');
    assert.equal(DockerCli.run(['ps', '-aq', '--filter', `id=${old}`]).trim(), '');
    assert.equal(DockerCli.run(['exec', OLD_CONTAINER, 'sh', '-c', 'echo "$CLAUDE_CODE_OAUTH_TOKEN"']).trim(), 'check-token');
  });

  await CheckStep.run('leaves the container as it was when the folder to mount isn’t there', () => {
    const before = stateOf(SETUP_CONTAINER);
    const refused = SetupCommand.run(NAME, keyA, SETUP_CONTAINER, { mount: '/no/such/folder' });
    assert.equal(refused.status, 1, refused.printed);
    assert.match(refused.printed, /There's no folder at \/no\/such\/folder on this host/);
    assert.equal(stateOf(SETUP_CONTAINER), before);
  });

  await CheckStep.run('mounts a folder of the host’s, for Claude and git to work in, and keeps it until it’s told not to', () => {
    // A folder that's there wherever Docker runs, as in Docker Desktop's own machine: the one
    // that Docker keeps another container's volume in, with the file put there above.
    const folder = DockerCli.run(['volume', 'inspect', '-f', '{{.Mountpoint}}', `${OLD_CONTAINER}-workspace`]).trim();
    const mounted = SetupCommand.run(NAME, keyA, SETUP_CONTAINER, { mount: folder });
    assert.equal(mounted.status, 0, mounted.printed);
    assert.equal(DockerCli.run(['exec', SETUP_CONTAINER, 'cat', '/home/claude/mount/marker']).trim(), 'kept');
    // Another user's repository, as one of the host's often is.
    DockerCli.run(['exec', SETUP_CONTAINER, 'sudo', '-n', 'git', 'init', '-q', '/home/claude/mount/code/project']);
    assert.equal(DockerCli.run(['exec', SETUP_CONTAINER, 'git', '-C', '/home/claude/mount/code/project', 'rev-parse', '--is-inside-work-tree']).trim(), 'true');
    const before = stateOf(SETUP_CONTAINER);
    assert.equal(SetupCommand.run(NAME, keyA, SETUP_CONTAINER).status, 0);
    assert.equal(stateOf(SETUP_CONTAINER), before);
    assert.equal(SetupCommand.run(NAME, keyA, SETUP_CONTAINER, { mount: '' }).status, 0);
    assert.equal(DockerCli.run(['exec', SETUP_CONTAINER, 'sh', '-c', 'ls /home/claude/mount | wc -l']).trim(), '0');
    assert.equal(client.logIn(SETUP_CONTAINER, hostKey, '/tmp/app_a').status, 0);
  });

  await CheckStep.run('ends each claude when the container stops', async () => {
    const app = await container.connect();
    await app.request('start', { process: 'waiting', args: APP_ARGS, cwd: '/workspace' });
    await app.close();
    const stopping = Date.now();
    DockerCli.run(['stop', NAME]);
    // docker stop kills what's still running after 10 seconds.
    assert.ok(Date.now() - stopping < 9000, `docker stop took ${Date.now() - stopping} ms`);
    const log = DockerCli.run(['logs', NAME]);
    assert.match(log, /SIGTERM: ending every process/);
    assert.match(log, /waiting ended/);
  });

  await CheckStep.run('keeps its records, Claude’s sign-in and the home folder, with Claude Code, when the container is recreated', async () => {
    DockerCli.run(['rm', NAME]);
    await container.start();
    DockerCli.run(['exec', NAME, 'test', '-f', '/home/claude/.claude/.claude.json']);
    assert.equal(DockerCli.run(['exec', NAME, 'git', 'config', '--global', 'user.name']).trim(), 'Check');
    assert.match(DockerCli.run(['exec', NAME, 'claude', '--version']), /\d+\.\d+\.\d+ \(Claude Code\)/);
    const app = await container.connect();
    const { processes } = await app.request('list', {});
    assert.deepEqual(processes.map((each) => each.process).sort(), ['chat', 'once', 'waiting']);
    assert.ok(processes.every((each) => !each.running && each.exit), JSON.stringify(processes));
    const { list } = await app.request('busEvents', { limit: 100 });
    assert.ok(list?.events.some(({ type }) => type === 'MessageReceivedEvent'), JSON.stringify(list));
    await app.close();
  });

  await CheckStep.run('updates Claude Code as the container starts', async () => {
    await Wait.until(() => DockerCli.run(['logs', NAME]).includes('claude update:'), 120000);
    assert.match(DockerCli.run(['logs', NAME]), /Claude Code is up to date|Successfully updated/);
  });

  await CheckStep.run('updates itself in place when the app asks, keeping the container and what was installed in it with sudo', async () => {
    // Outside the volumes, so recreating the container would lose it.
    DockerCli.run(['exec', NAME, 'sudo', '-n', 'touch', '/opt/installed']);
    const id = container.id();
    container.offerUpdate(CheckArchive.pack(CheckArchive.NEWER));
    const app = await container.connect();
    assert.deepEqual(await app.request('update', {}), { version: CheckArchive.NEWER });
    await container.serverStarted(2);
    await (await container.connect(CheckArchive.NEWER)).close();
    assert.equal(container.id(), id);
    DockerCli.run(['exec', NAME, 'test', '-f', '/opt/installed']);
    assert.equal(DockerCli.run(['exec', NAME, 'sh', '-c', 'ls -d /tmp/floqix-update-* 2>/dev/null || echo none']).trim(), 'none');
  });
}

if (process.argv.includes('--clean')) {
  const removed = CheckResources.remove();
  console.log(`Removed what checks left: ${removed.containers} containers, ${removed.volumes} volumes, ${removed.images} images.`);
} else {
  // Stopped from the keyboard, or by the toolbox's end, it still removes what it made.
  for (const signal of ['SIGINT', 'SIGTERM'] as const) {
    process.on(signal, () => {
      CheckResources.remove(NAME);
      process.exit(130);
    });
  }
  console.log(`Checking the host's image as ${NAME}.`);
  try {
    await main();
    console.log('All checks passed.');
  } catch (error) {
    console.log(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  } finally {
    CheckResources.remove(NAME);
  }
}
