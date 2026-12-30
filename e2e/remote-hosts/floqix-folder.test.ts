// The .floqix folder of a project on a host, for each kind of host: the app has the host server
// there write copies of what you've added on the local machine in it, as the project is created,
// and once the app connects to the host again, those that are missing. floqix-folder.test.ts, in
// the folder above, has what goes in the folder on the local machine.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Wait } from '../lib/app/wait.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import type { TestHost } from './lib/test-hosts/testHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 300_000;

// Each kind of host, with the .floqix folder of the project there.
const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, folder: '/home/dev/code/site/.floqix' },
  { a: 'a container', kind: ContainerTestHost, folder: '/home/claude/.floqix' },
];

// The files of a skill, with a script among them, and an MCP server's config, with a token in it.
const SKILL = { 'SKILL.md': '---\nname: compost\ndescription: Tends the compost.\n---\n', 'scripts/turn.sh': '#!/bin/sh\necho Turned\n' };
const MCP_SERVER = { type: 'http', url: 'https://notes.example.com/mcp', headers: { Authorization: 'Bearer test-token' } };

// Resolves once folder, on host, has the record of its copy of the MCP server, which the app
// copies last.
async function untilCopied(host: TestHost, folder: string) {
  await Wait.until(`the copies in ${folder}`, () => host.server.run(`grep -q mcpServers/notes ${folder}/copies.json && echo copied`));
}

describe('a project', { concurrency: 2 }, () => {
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
  }
});
