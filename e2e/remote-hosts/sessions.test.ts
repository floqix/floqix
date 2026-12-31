// A session on a host, for each kind of host, that something goes wrong with after it has
// been set up: the app loses its connection to it, or quits, while Claude works; the host
// reboots, comes back at another address, runs out of memory, or has its host server killed
// or removed; Claude is signed out there, or Claude Code removed; or Claude's API, or the
// project's folder, is gone. The chat says what's wrong, and the session goes on once that's
// seen to.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Chat } from './lib/chat.ts';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { UnknownHostname } from './lib/mock-internet/faults/unknownHostname.ts';
import { HeldReply } from './lib/mock-internet/sites/mock-claude-server/model-replies/heldReply.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import type { TestHost } from './lib/test-hosts/test-host/testHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 480_000;

// Each kind of host, with what the app calls what runs claude there.
const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, server: "Floqix's host server" },
  { a: 'a container', kind: ContainerTestHost, server: "the app's container" },
];

// How many conversations claude has kept on host: one for as long as the session goes on in the
// same.
async function conversations(host: TestHost) {
  return Number(await host.server.run('ls ~/.claude/projects/*/*.jsonl | wc -l'));
}

describe('a session', { concurrency: 4 }, () => {
  for (const { a, kind, server } of HOSTS) {
    test(`on ${a}, Claude works on while the app has no connection there`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const { chat, reply } = await bed.putToWork(app);

      // When
      await host.firewall.drop(2222);
      await host.server.disconnect();
      const offline = await chat.offline();
      reply.finish('Here it is.');
      await host.server.untilSaved('Here it is.');
      await host.firewall.allow(2222);
      await chat.replied(`${HeldReply.START}Here it is.`);

      // Then
      assert.equal(offline, `${host.address} is offline· Showing the copy saved here`);
    });

    test(`on ${a}, Claude works on while the app is closed`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const { reply } = await bed.putToWork(app);

      // When
      await app.close();
      reply.finish('Here it is.');
      await host.server.untilSaved('Here it is.');
      const chat = new Chat(await bed.openApp());
      await chat.replied(`${HeldReply.START}Here it is.`);
      await chat.send('Are you there?');
      await chat.replied(ModelReplies.to('Are you there?'));

      // Then
      assert.equal(await conversations(host), 1);
    });

    test(`on ${a} that reboots while Claude works, it goes on with your next message`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const { chat } = await bed.putToWork(app);

      // When
      await host.shutDown();
      await chat.offline();
      await host.bootAgain();
      await chat.online();
      const problem = await chat.problem();
      await chat.send('Are you there?');
      await chat.replied(ModelReplies.to('Are you there?'));

      // Then
      assert.equal(problem, `Claude ran into a problem claude exited as ${server} on ${host.address} stopped.`);
    });

    test(`on ${a} whose host server is killed while Claude works, it goes on with your next message`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const { chat } = await bed.putToWork(app);

      // When
      await host.server.kill();
      const problem = await chat.problem();
      await chat.send('Are you there?');
      await chat.replied(ModelReplies.to('Are you there?'));

      // Then
      assert.equal(problem, `Claude ran into a problem claude exited as ${server} on ${host.address} stopped.`);
    });

    test(`on ${a} that runs out of memory as Claude works, it goes on with your next message`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const { chat } = await bed.putToWork(app);

      // When
      await host.runOutOfMemory('claude .*stream-json');
      const problem = await chat.problem();
      await chat.send('Are you there?');
      await chat.replied(ModelReplies.to('Are you there?'));

      // Then
      assert.equal(problem, 'Claude ran into a problem claude was terminated by SIGKILL without replying.');
    });

    test(`on ${a} that comes back at another address, it goes on once you've entered that`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const { address } = host;
      const chat = new Chat(app);
      await chat.send('Hello');
      await chat.replied(ModelReplies.to('Hello'));
      await host.shutDown();
      await host.changeAddress();
      await host.bootAgain();

      // When
      const dialog = await HostSetupDialog.reconnect(app, address);
      // As the app finds no answer where the host was, the command comes up, which moves the
      // address: a click on it before then can miss it.
      await dialog.says(HostSetupDialog.ENTER_ADDRESS, /No answer yet/);
      await dialog.enterAddress(host.address);
      await dialog.done(HostSetupDialog.SIGN_IN);
      await dialog.close();
      await chat.open();
      await chat.send('Are you there?');
      await chat.replied(ModelReplies.to('Are you there?'));

      // Then
      assert.equal(await conversations(host), 1);
    });

    test(`on ${a} that Floqix was removed from, it goes on once the command has run there again`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const chat = new Chat(app);
      await chat.send('Hello');
      await chat.replied(ModelReplies.to('Hello'));
      await host.server.remove();

      // When
      const dialog = await HostSetupDialog.reconnect(app, host.address);
      await host.run(await dialog.copyCommand());
      await dialog.done(HostSetupDialog.SIGN_IN);
      await dialog.close();
      await chat.open();
      await chat.send('Are you there?');
      await chat.replied(ModelReplies.to('Are you there?'));

      // Then
      assert.equal(await conversations(host), 1);
    });

    test(`on ${a} where Claude has been signed out, your message goes again once you've signed it in`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const chat = new Chat(app);
      bed.internet.claude.account.endSignIns();

      // When
      await chat.send('Hello');
      const card = await chat.card();
      await chat.signInPanel.signIn(bed.browser);
      await chat.replied(ModelReplies.to('Hello'));

      // Then
      assert.equal(card, `Sign Claude in on ${host.address}`);
    });

    test(`on ${a} that Claude Code was removed from, your message goes again once it's installed`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const chat = new Chat(app);
      await host.server.run('rm -rf ~/.local/bin/claude ~/.local/share/claude');

      // When
      await chat.send('Hello');
      const card = await chat.card();
      await chat.installClaudeCode();
      await chat.replied(ModelReplies.to('Hello'));

      // Then
      assert.equal(card, `Install Claude Code on ${host.address}`);
    });

    test(`on ${a} that can't reach Claude's API for a while, the reply comes once it can`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { app } = await bed.openSession(kind);
      const chat = new Chat(app);
      bed.internet.breakDown('api.anthropic.com', new UnknownHostname());

      // When
      await chat.send('Hello');
      await bed.internet.untilLookedUp('api.anthropic.com', 4);
      bed.internet.repair('api.anthropic.com');
      await chat.replied(ModelReplies.to('Hello'));

      // Then
      assert.deepEqual(await app.texts({ selector: '[role="alert"]' }), []);
    });
  }

  test("on an SSH host whose project's folder is gone, it goes on once the folder is back", { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, app } = await bed.openSession(SshTestHost);
    const chat = new Chat(app);
    await host.user('rm -r code/site');

    // When
    await chat.send('Hello');
    const problem = await chat.problem();
    await host.user('mkdir code/site');
    await chat.send('Are you there?');
    await chat.replied(ModelReplies.to('Are you there?'));

    // Then
    assert.equal(problem, "Claude ran into a problem There's no folder at /home/dev/code/site.");
  });
});
