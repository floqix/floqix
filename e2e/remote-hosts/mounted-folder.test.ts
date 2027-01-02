// A folder of its host's that a container has mounted, as you enter it under Advanced in Add a
// container, for Claude to work on the host's own files: on a remote host, where the app's command
// mounts it, and on the local machine, where the app does. Nothing looks for it until then, so one
// that isn't there stops the container from being created, and where that's done says so. Docker
// mounts a folder only as it creates a container, so one that's there already is recreated for it,
// with all that it keeps. An SSH host takes none, as Claude works in the host's own folders there.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { describe, test } from 'node:test';
import { Chat } from './lib/chat.ts';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { LocalDockerTestHost } from './lib/test-hosts/localDockerTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 420_000;

// Where the folder is in the container, and a folder on a remote host, whose path has a space in
// it, as many do, which its shell has to take as part of the path.
const MOUNTED = '/home/claude/mount';
const FOLDER = '/home/dev/code/herb garden';

// A file in the folder, what it holds, and the message that has Claude write it.
const FILE = 'rota.md';
const ROTA = '# Rota\n\n- Monday: beds 1 to 8';
const MESSAGE = 'Write a rota for the garden';

describe('a folder to mount in a container', { concurrency: true }, () => {
  test("on a remote host has to be there for the app's command to mount it, and then Claude writes in it as you", { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, app, dialog } = await bed.addHost(ContainerTestHost);
    const chat = new Chat(app);
    bed.internet.claude.replies.useTools(MESSAGE, [{ name: 'Write', input: { file_path: `${MOUNTED}/${FILE}`, content: `${ROTA}\n` } }]);

    // When
    await dialog.enterFolderToMount(FOLDER);
    await dialog.enterAddress(host.address);
    const command = await dialog.copyCommand();
    const refused = await host.run(command);
    await host.user(`mkdir -p '${FOLDER}'`);
    const setUp = await host.run(command);
    await dialog.done(HostSetupDialog.INSTALL);
    await dialog.signIn(bed.browser);
    await dialog.createProject('Garden', MOUNTED);
    await chat.send(MESSAGE);
    await chat.allowOnce();
    await chat.replied(ModelReplies.to(MESSAGE));
    const written = await host.user(`cd '${FOLDER}' && stat --format %U ${FILE} && cat ${FILE}`);

    // Then
    const said = `There's no folder at ${FOLDER} on this host. Create it, then run the command again. Or enter another folder in the app, then run the command it shows.`;
    assert.deepEqual({ refused, exitCode: setUp.exitCode, written }, { refused: { exitCode: 1, said }, exitCode: 0, written: `dev\n${ROTA}` });
  });

  test("on a remote host goes in a container that's there already as its command recreates it, with what it keeps", { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, app, dialog: first } = await bed.connectHost(ContainerTestHost);
    await first.close();
    await host.server.run('echo Kept >~/notes.md');
    await host.user(`mkdir -p '${FOLDER}' && cat >'${FOLDER}/${FILE}' <<'END'\n${ROTA}\nEND`);
    const dialog = await HostSetupDialog.add(app, host.kind);

    // When
    await dialog.enterFolderToMount(FOLDER);
    await dialog.enterAddress(host.address);
    const { exitCode } = await host.run(await dialog.copyCommand());
    await dialog.done(HostSetupDialog.INSTALL);
    const inContainer = await host.server.run(`cat ~/notes.md ${MOUNTED}/${FILE}`);

    // Then
    assert.deepEqual({ exitCode, inContainer }, { exitCode: 0, inContainer: `Kept\n${ROTA}` });
  });

  test('on the local machine has to be there for the app to mount it', { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const docker = await bed.startHost(LocalDockerTestHost);
    await docker.allowYou();
    docker.installCommand(bed.programs);
    const folder = docker.localFolder('herb garden');
    const dialog = await HostSetupDialog.add(await bed.startApp(), docker.kind);

    // When
    await dialog.enterFolderToMount(folder);
    await dialog.enterAddress('localhost');
    const notThere = await dialog.says(HostSetupDialog.CONNECT, /no folder/);
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, FILE), `${ROTA}\n`);
    await dialog.tryAgain();
    await dialog.done(HostSetupDialog.INSTALL);
    const inContainer = await docker.server.run(`cat ${MOUNTED}/${FILE}`);

    // Then
    assert.deepEqual({ notThere, inContainer }, { notThere: `There's no folder at ${folder}. Create it, then try again, or enter another folder under Advanced.`, inContainer: ROTA });
  });

  test("on the local machine goes in a container that's there already once you say that it may be recreated, and its session goes on", { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { docker, app } = await bed.openLocalSession();
    const chat = new Chat(app);
    await chat.send('Hello');
    await chat.replied(ModelReplies.to('Hello'));
    await chat.turnEnded();
    const folder = docker.localFolder('herb garden');
    fs.mkdirSync(folder);
    fs.writeFileSync(path.join(folder, FILE), `${ROTA}\n`);
    const dialog = await HostSetupDialog.add(app, docker.kind);

    // When
    await dialog.enterFolderToMount(folder);
    await dialog.enterAddress('localhost');
    const asks = await dialog.says(HostSetupDialog.CONNECT, /doesn't have the folder/);
    await dialog.recreateContainer();
    await dialog.done(HostSetupDialog.SIGN_IN);
    await dialog.close();
    await chat.open();
    await chat.online();
    await chat.send('Are you there?');
    await chat.replied(ModelReplies.to('Are you there?'));
    const inContainer = await docker.server.run(`cat ${MOUNTED}/${FILE}`);

    // Then
    const expected = "The container doesn't have the folder mounted. Docker can change that only by recreating the container, which stops the sessions running there. It keeps its projects, and Claude's sign-in and history. What Claude installed there with sudo is lost.";
    assert.deepEqual({ asks, inContainer }, { asks: expected, inContainer: ROTA });
  });
});
