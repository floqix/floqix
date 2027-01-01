// The .floqix folder of a project on a host, for each kind of host: the app has the host server
// there write copies of what you've added on the local machine in it, as the project is created,
// and once the app connects to the host again, those that are missing; and one that's out of sync
// once you resync it on the Skills page. Claude there has those copies, but for what you turn off
// on the project's page, and for an MCP server that's set up there under the same name.
// floqix-folder.test.ts, in the folder above, has what goes in the folder on the local machine,
// resync.test.ts what the Skills page shows of its copies, and project-page.test.ts what the
// project's page does.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { App } from '../lib/app/app.ts';
import { Wait } from '../lib/wait.ts';
import { Chat } from './lib/chat.ts';
import { HeldReply } from './lib/mock-internet/sites/mock-claude-server/model-replies/heldReply.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import type { TestHost } from './lib/test-hosts/test-host/testHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 300_000;

// Each kind of host, with the .floqix folder of the project there.
const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, folder: '/home/dev/code/site/.floqix' },
  { a: 'a container', kind: ContainerTestHost, folder: '/home/claude/.floqix' },
];

// What a skill tells Claude to do, its files, with a script among them, and an MCP server's config,
// with a token in it.
const INSTRUCTIONS = 'Turn the compost once a week.';
const SKILL = { 'SKILL.md': skillFile(INSTRUCTIONS), 'scripts/turn.sh': '#!/bin/sh\necho Turned\n' };
const MCP_SERVER = { type: 'http', url: 'https://notes.example.com/mcp', headers: { Authorization: 'Bearer test-token' } };

// What the skill tells Claude to do once you've changed it on the local machine, its script once
// you've changed that there, and once it was changed on the host.
const YOUR_INSTRUCTIONS = 'Turn the compost twice a week.';
const YOURS = '#!/bin/sh\necho Turned twice\n';
const THEIRS = '#!/bin/sh\necho Turned on the host\n';

// The SKILL.md of the compost skill, which tells Claude to do what instructions says.
function skillFile(instructions: string) {
  return `---\nname: compost\ndescription: Tends the compost.\n---\n${instructions}\n`;
}

// The config of an MCP server that writes whose it is in ~/started on the host each time a claude
// there starts it, and does no more, so claude can't connect to it.
function serverOf(whose: string) {
  return { command: 'sh', args: ['-c', `echo ${whose} >>~/started`] };
}

// Resolves once folder, on host, has the record of its copy of the MCP server, which the app
// copies last.
async function untilCopied(host: TestHost, folder: string) {
  await Wait.until(`the copies in ${folder}`, () => host.server.run(`grep -q mcpServers/notes ${folder}/copies.json && echo copied`));
}

// Resyncs the compost skill in the project on the host, on the Projects tab of the skill's page in
// app, once the tab says that its copy there is as state says. The page looks at the copies as it
// opens, so it's opened anew.
async function resync(app: App, state: RegExp) {
  await app.click({ selector: 'nav button', pattern: /^Hosts/ });
  await app.click({ selector: 'nav button', name: 'Skills' });
  await app.click({ selector: 'main button', pattern: /^compost/ });
  await app.click({ selector: '[role="tab"]', pattern: /^Projects/ });
  await app.find({ selector: 'main tbody td', pattern: state });
  await app.click({ selector: 'button', pattern: /^Resync: Site on / });
  await app.find({ selector: 'main tbody td', pattern: /^Synced/ });
}

// Turns the skill named name on or off (on) in the project of the session that's open in app, on the
// project's page, which Skills in the chat's + menu opens, and goes back to the chat.
async function turn(app: App, name: string, on: boolean) {
  await app.click({ name: 'Add files or skills' });
  await app.click({ selector: '[role="menuitem"]', pattern: /^Skills/ });
  await app.click({ selector: `[role="switch"][aria-checked="${!on}"]`, name });
  await app.find({ selector: `[role="switch"][aria-checked="${on}"]`, name });
  await app.press('Escape');
  await app.waitForFocus({ name: 'Prompt' });
}

describe('a project', { concurrency: 4 }, () => {
  for (const { a, kind, folder } of HOSTS) {
    test(`on ${a} gets copies of what you've added in its .floqix folder, and again once they've gone`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      bed.addSkill('compost', SKILL);
      bed.addMcpServer('notes', MCP_SERVER);

      // When
      const { host, app } = await bed.openSession(kind);
      await untilCopied(host, folder);
      await app.close();
      await host.server.run(`rm -r ${folder}`);
      await bed.openApp();
      await untilCopied(host, folder);
      const files = await host.server.run(`find ${folder} -type f -printf '%P\\n'`);
      const servers = await host.server.run(`cat ${folder}/.mcp.json`);
      const mode = await host.server.run(`stat --format %a ${folder}/.mcp.json`);
      const ran = await host.server.run(`${folder}/skills/compost/scripts/turn.sh`);

      // Then
      const expected = {
        files: ['.gitignore', '.mcp.json', 'CLAUDE.md', 'copies.json', 'skills/compost/SKILL.md', 'skills/compost/scripts/turn.sh'],
        servers: { mcpServers: { notes: MCP_SERVER } },
        mode: '600',
        ran: 'Turned',
      };
      assert.deepEqual({ files: files.split('\n').sort(), servers: JSON.parse(servers), mode, ran }, expected);
    });

    test(`on ${a} has a skill as it was until you resync it, and Resync undoes what was changed there`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      bed.addSkill('compost', SKILL);
      bed.addMcpServer('notes', MCP_SERVER);
      const { host, app } = await bed.openSession(kind);
      await untilCopied(host, folder);
      const script = `${folder}/skills/compost/scripts/turn.sh`;

      // When
      bed.changeSkill('compost', { 'scripts/turn.sh': YOURS });
      const before = await host.server.run(script);
      await resync(app, /^Out of sync/);
      const resynced = await host.server.run(script);
      await host.server.run(`cat >${script} <<'END'\n${THEIRS}END`);
      const changed = await host.server.run(script);
      await resync(app, /changed in the project/i);
      const undone = await host.server.run(script);

      // Then
      const expected = { before: 'Turned', resynced: 'Turned twice', changed: 'Turned on the host', undone: 'Turned twice' };
      assert.deepEqual({ before, resynced, changed, undone }, expected);
    });

    test(`on ${a} gives Claude a skill while it's on there, and not once you've turned it off`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      bed.addSkill('compost', SKILL);
      bed.addMcpServer('notes', MCP_SERVER);
      const { host, app } = await bed.openSession(kind);
      await untilCopied(host, folder);
      const chat = new Chat(app);

      // When
      // Claude Code gives the model the instructions of a skill it has, and otherwise the command as
      // you typed it, and the mock model repeats what it's given.
      await chat.send('/compost');
      await chat.replied(INSTRUCTIONS);
      await turn(app, 'compost', false);
      await chat.send('/compost');
      await chat.replied(ModelReplies.to('/compost'));
      const skills = await host.server.run(`find ${folder} -name SKILL.md`);
      const conversations = await host.server.run('ls ~/.claude/projects/*/*.jsonl | wc -l');

      // Then
      assert.deepEqual({ skills, conversations }, { skills: '', conversations: '1' });
    });

    test(`on ${a} gives Claude a skill that you turned on as it worked, from your next message on, even once the app was closed`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      bed.addSkill('compost', SKILL);
      bed.addMcpServer('notes', MCP_SERVER);
      const { host, app } = await bed.openSession(kind);
      await untilCopied(host, folder);
      await turn(app, 'compost', false);
      const { reply } = await bed.putToWork(app);

      // When
      await turn(app, 'compost', true);
      await app.close();
      reply.finish('Here it is.');
      await host.server.untilSaved('Here it is.');
      const chat = new Chat(await bed.openApp());
      await chat.replied(`${HeldReply.START}Here it is.`);
      await chat.send('/compost');
      await chat.replied(INSTRUCTIONS);

      // Then
      assert.equal(await host.server.run('ls ~/.claude/projects/*/*.jsonl | wc -l'), '1');
    });

    test(`on ${a} gives Claude a skill as you've resynced it, from your next message on`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      bed.addSkill('compost', SKILL);
      bed.addMcpServer('notes', MCP_SERVER);
      const { host, app } = await bed.openSession(kind);
      await untilCopied(host, folder);
      const chat = new Chat(app);
      await chat.send('Hello');
      await chat.replied(ModelReplies.to('Hello'));
      await chat.send('/compost');
      await chat.replied(INSTRUCTIONS);
      await chat.turnEnded();

      // When
      bed.changeSkill('compost', { 'SKILL.md': skillFile(YOUR_INSTRUCTIONS) });
      await resync(app, /^Out of sync/);
      await chat.open();
      await chat.send('/compost');
      await chat.replied(YOUR_INSTRUCTIONS);

      // Then
      assert.equal(await host.server.run('ls ~/.claude/projects/*/*.jsonl | wc -l'), '1');
    });

    test(`on ${a} gives Claude the MCP server that's set up there, not the copy of yours by its name`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      bed.addMcpServer('notes', serverOf('yours'));
      const { host, app, dialog } = await bed.connectHost(kind);
      await host.server.addMcpServer('notes', serverOf('set-up-there'));
      await dialog.signIn(bed.browser);
      await bed.createProject(host, dialog);
      await untilCopied(host, folder);
      const chat = new Chat(app);

      // When
      await chat.send('Hello');
      await chat.replied(ModelReplies.to('Hello'));
      await Wait.until('Claude to start an MCP server', () => host.server.run('cat ~/started || true'));

      // Then
      assert.equal(await host.server.run('sort --unique ~/started'), 'set-up-there');
    });
  }
});
