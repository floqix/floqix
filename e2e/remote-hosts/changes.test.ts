// A change that Claude asks to make to a file on a host, for each kind of host. claude asks with
// all of what it would write, so the app reads the file there too, through its host server, and the
// chat shows you what would change in it before you answer, as on the local machine.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Chat } from './lib/chat.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 300_000;

// Each kind of host, with a file in the folder that Claude works in there.
const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost, file: '/home/dev/code/site/rota.md' },
  { a: 'a container', kind: ContainerTestHost, file: '/home/claude/rota.md' },
];

const MESSAGE = 'Water beds 9 to 16 on Sundays';

// What the file holds, and what Claude writes in its place, each without its last line break.
const BEFORE = '# Rota\n\n- Monday: beds 1 to 8\n- Friday: beds 9 to 16';
const AFTER = '# Rota\n\n- Monday: beds 1 to 8\n- Sunday: beds 9 to 16';

describe('a change that Claude asks to make', { concurrency: 2 }, () => {
  for (const { a, kind, file } of HOSTS) {
    test(`on ${a} is compared with the file there, and made once you allow it`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind);
      const chat = new Chat(app);
      await host.server.run(`cat >${file} <<'END'\n${BEFORE}\nEND`);
      // claude writes a file that's there already only once Claude has read it.
      bed.internet.claude.replies.useTools(MESSAGE, [
        { name: 'Read', input: { file_path: file } },
        { name: 'Write', input: { file_path: file, content: `${AFTER}\n` } },
      ]);

      // When
      await chat.send(MESSAGE);
      const asked = await chat.askedToChange();
      await chat.allowOnce();
      await chat.replied(ModelReplies.to(MESSAGE));
      const written = await host.server.run(`cat ${file}`);

      // Then
      const expected = { question: 'Do you want to make this edit to rota.md?', deletes: ['- Friday: beds 9 to 16'], adds: ['- Sunday: beds 9 to 16'], written: AFTER };
      assert.deepEqual({ ...asked, written }, expected);
    });
  }
});
