// Setting a host up, of each kind, from the address you give the app to Claude's reply in a
// session there, as you do: the command that the app gives you, run on the host, Claude Code,
// installed with Anthropic's own installer, and Claude signed in through your browser. All of
// it is real but Claude's server (see CLAUDE.md).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HostSetupDialog } from './lib/host-dialog/hostSetupDialog.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { SignedInPageRequestHandler } from './lib/mock-internet/sites/mock-claude-server/request-handlers/signed-in-page/signedInPageRequestHandler.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 300_000;

test('an SSH host is set up with one command, and Claude works there', { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const host = await bed.startHost(SshTestHost);
  await host.user('mkdir -p code/site');
  const app = await bed.startApp();
  const dialog = await HostSetupDialog.add(app, host.kind);

  // When
  await dialog.enterAddress(host.address);
  const command = await host.run(await dialog.copyCommand());
  await dialog.done(HostSetupDialog.INSTALL);
  const browserSays = await dialog.signIn(bed.browser);
  await dialog.createProject('Site', '/home/dev/code/site');
  await app.send('Hello');
  await app.find({ name: ModelReplies.to('Hello') });
  const claudeWorksIn = await host.user('basename ~/.claude/projects/*');

  // Then
  const expected = { command: { exitCode: 0, said: 'Claude will run here as dev.' }, browserSays: SignedInPageRequestHandler.TEXT, claudeWorksIn: '-home-dev-code-site' };
  assert.deepEqual({ command, browserSays, claudeWorksIn }, expected);
});

test('a container is set up with one command, and Claude works in it', { timeout: TIMEOUT }, async (t) => {
  // Given
  const bed = await TestBed.make(t);
  const host = await bed.startHost(ContainerTestHost);
  const app = await bed.startApp();
  const dialog = await HostSetupDialog.add(app, host.kind);

  // When
  await dialog.enterAddress(host.address);
  const command = await host.run(await dialog.copyCommand());
  await dialog.done(HostSetupDialog.INSTALL);
  const browserSays = await dialog.signIn(bed.browser);
  await dialog.createProject('Site');
  await app.send('Hello');
  await app.find({ name: ModelReplies.to('Hello') });
  const claudeWorksIn = await host.root("docker exec floqix sh -c 'ls ~/.claude/projects'");

  // Then
  const ready = "If this host has a firewall, allow inbound TCP connections on port 2222. On AWS or another cloud, that's in its security group.";
  const expected = { command: { exitCode: 0, said: ready }, browserSays: SignedInPageRequestHandler.TEXT, claudeWorksIn: '-home-claude' };
  assert.deepEqual({ command, browserSays, claudeWorksIn }, expected);
});
