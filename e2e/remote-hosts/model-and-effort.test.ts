// The model and the effort level that the pickers under a session's text box show on a host, for
// each kind of host. As the user asked, they're those that claude there really works with: what
// Claude Code's settings on the host give, or your environment there, until you pick others in
// the session or switch with /model or /effort. So each test has the pickers show them, and
// compares them with what claude asks the model for its reply with.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { Chat } from './lib/chat.ts';
import { ModelReplies } from './lib/mock-internet/sites/mock-claude-server/model-replies/modelReplies.ts';
import { ContainerTestHost } from './lib/test-hosts/containerTestHost.ts';
import { SshTestHost } from './lib/test-hosts/sshTestHost.ts';
import type { TestHost } from './lib/test-hosts/test-host/testHost.ts';
import { TestBed } from './lib/testBed.ts';

const TIMEOUT = 300_000;

const HOSTS = [
  { a: 'an SSH host', kind: SshTestHost },
  { a: 'a container', kind: ContainerTestHost },
];

// Claude Code's settings on the host as each session opens, which give Sonnet 5.5 at High, as
// claude itself saves the two: the effort level for that model alone. They name the model by its
// ID, as an alias, such as sonnet, goes to a newer one in time.
const SETTINGS = { model: 'claude-sonnet-5-5', modelSettings: { 'claude-sonnet-5-5': { effortLevel: 'high' } } };

// The same settings, with an environment variable that sets the effort level for every model, to
// Max, which outranks what the rest of them give.
const AT_MAX = { ...SETTINGS, env: { CLAUDE_CODE_EFFORT_LEVEL: 'max' } };

// Has each login on host, an SSH host, set variables, such as NAME=value, in your environment,
// which the host server takes on as it starts, for claude to run in.
async function setAtLogin(host: TestHost, variables: string) {
  await host.user(`echo 'export ${variables}' >>~/.profile && systemctl --user restart floqix`);
}

// Sends message in chat, and waits until Claude has replied to it and the turn has ended.
async function ask(chat: Chat, message: string) {
  await chat.send(message);
  await chat.replied(ModelReplies.to(message));
  await chat.turnEnded();
}

describe('the model and effort level that the pickers show', { concurrency: 4 }, () => {
  for (const { a, kind } of HOSTS) {
    test(`on ${a} are what claude there works with, from its settings, once you've picked others and after /model and /effort`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { app } = await bed.openSession(kind, SETTINGS);
      const chat = new Chat(app);

      // When
      await chat.worksWith('Sonnet 5.5', 'High');
      await ask(chat, 'Hello');
      await chat.pickEffort('Low');
      await ask(chat, 'Are you there?');
      await chat.worksWith('Sonnet 5.5', 'Low');
      await chat.send('/model claude-opus-4-8');
      await chat.worksWith('Opus 4.8', 'Low');
      await chat.send('/effort max');
      await chat.worksWith('Opus 4.8', 'Max');
      await ask(chat, 'And now?');
      await chat.worksWith('Opus 4.8', 'Max');

      // Then
      const { requests } = bed.internet.claude;
      assert.deepEqual(['Hello', 'Are you there?', 'And now?'].map((message) => requests.to(message)), [
        { model: 'claude-sonnet-5-5', effort: 'high' },
        { model: 'claude-sonnet-5-5', effort: 'low' },
        { model: 'claude-opus-4-8', effort: 'max' },
      ]);
    });

    test(`on ${a} are what you pick before a session's first message, rather than the level that CLAUDE_CODE_EFFORT_LEVEL sets there`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { app } = await bed.openSession(kind, AT_MAX);
      const chat = new Chat(app);
      await chat.worksWith('Sonnet 5.5', 'Max');

      // When
      await chat.pickEffort('Low');
      await ask(chat, 'Hello');
      await chat.worksWith('Sonnet 5.5', 'Low');

      // Then
      assert.deepEqual(bed.internet.claude.requests.to('Hello'), { model: 'claude-sonnet-5-5', effort: 'low' });
    });

    test(`on ${a} are what /effort switches to, then what you pick, once Claude has worked at the level that CLAUDE_CODE_EFFORT_LEVEL sets there`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { app } = await bed.openSession(kind, AT_MAX);
      const chat = new Chat(app);

      // When
      await chat.worksWith('Sonnet 5.5', 'Max');
      await ask(chat, 'Hello');
      await chat.send('/effort low');
      await chat.worksWith('Sonnet 5.5', 'Low');
      await ask(chat, 'Are you there?');
      await chat.pickEffort('High');
      await ask(chat, 'And now?');
      await chat.worksWith('Sonnet 5.5', 'High');

      // Then
      const { requests } = bed.internet.claude;
      assert.deepEqual(['Hello', 'Are you there?', 'And now?'].map((message) => requests.to(message)), [
        { model: 'claude-sonnet-5-5', effort: 'max' },
        { model: 'claude-sonnet-5-5', effort: 'low' },
        { model: 'claude-sonnet-5-5', effort: 'high' },
      ]);
    });

    test(`on ${a} are what a message queued behind /effort goes with`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { app } = await bed.openSession(kind, SETTINGS);
      const { chat, reply } = await bed.putToWork(app);
      await chat.send('/effort max');
      await chat.send('Are you there?');

      // When
      reply.finish('Here it is.');
      await chat.replied(ModelReplies.to('Are you there?'));
      await chat.worksWith('Sonnet 5.5', 'Max');

      // Then
      assert.deepEqual(bed.internet.claude.requests.to('Are you there?'), { model: 'claude-sonnet-5-5', effort: 'max' });
    });

    test(`on ${a} are what its settings give now, for a session you go on with after they've changed`, { timeout: TIMEOUT }, async (t) => {
      // Given
      const bed = await TestBed.make(t);
      const { host, app } = await bed.openSession(kind, SETTINGS);
      await ask(new Chat(app), 'Hello');
      await app.close();
      await host.server.configureClaude({ model: 'claude-opus-4-8', env: { CLAUDE_CODE_EFFORT_LEVEL: 'max' } });

      // When
      const chat = new Chat(await bed.openApp());
      await chat.online();
      await chat.worksWith('Opus 4.8', 'Max');
      await ask(chat, 'Are you there?');
      await chat.worksWith('Opus 4.8', 'Max');

      // Then
      assert.deepEqual(bed.internet.claude.requests.to('Are you there?'), { model: 'claude-opus-4-8', effort: 'max' });
    });
  }

  // A container has no environment of yours: the app's command creates it with its own.
  test("on an SSH host are what your environment there sets, which outranks its settings, for a session you go on with too, until /effort switches it", { timeout: TIMEOUT }, async (t) => {
    // Given
    const bed = await TestBed.make(t);
    const { host, app } = await bed.openSession(SshTestHost, SETTINGS);
    await ask(new Chat(app), 'Hello');
    await app.close();
    await setAtLogin(host, 'ANTHROPIC_MODEL=claude-opus-4-8 CLAUDE_CODE_EFFORT_LEVEL=max');

    // When
    const chat = new Chat(await bed.openApp());
    await chat.online();
    await chat.worksWith('Opus 4.8', 'Max');
    await ask(chat, 'Are you there?');
    await chat.worksWith('Opus 4.8', 'Max');
    await chat.send('/effort low');
    await chat.worksWith('Opus 4.8', 'Low');
    await ask(chat, 'And now?');

    // Then
    const { requests } = bed.internet.claude;
    assert.deepEqual(['Are you there?', 'And now?'].map((message) => requests.to(message)), [
      { model: 'claude-opus-4-8', effort: 'max' },
      { model: 'claude-opus-4-8', effort: 'low' },
    ]);
  });
});
