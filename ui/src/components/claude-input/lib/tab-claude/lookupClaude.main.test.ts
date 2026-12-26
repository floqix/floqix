// Tests for a claude started only to say what a session would have (lookupClaude.main.ts).
// npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ClaudeCli } from '../../../../lib/claude-cli/claudeCli.main.ts';
import { LookupClaude } from './lookupClaude.main.ts';

// A claude that answers nothing by itself: a test has it answer what it was asked last
// (answer), and says how often its stdin was closed (closed).
class SilentClaudeCli extends ClaudeCli {
  closed = 0;
  private lastId = '';

  write(text: string) {
    // What the app writes here is a control request, which has an ID.
    this.lastId = (JSON.parse(text) as { request_id: string }).request_id;
  }

  end() {
    this.closed += 1;
  }

  answer(response: object) {
    this.emit('stdout', `${JSON.stringify({ type: 'control_response', response: { request_id: this.lastId, ...response } })}\n`);
  }
}

test('it resolves with what claude answers', async () => {
  // Given
  const cli = new SilentClaudeCli();
  const claude = new LookupClaude(cli);

  // When
  const asked = claude.ask({ subtype: 'initialize' });
  cli.answer({ subtype: 'success', response: { commands: [] } });
  const answer = await asked;
  claude.end();

  // Then
  assert.deepEqual(answer, { commands: [] });
});

test("it resolves with undefined for a request claude doesn't know", async () => {
  // Given
  const cli = new SilentClaudeCli();
  const claude = new LookupClaude(cli);

  // When
  const asked = claude.ask({ subtype: 'reload_plugins' });
  cli.answer({ subtype: 'error', error: 'Unsupported control request subtype: reload_plugins' });
  const answer = await asked;
  claude.end();

  // Then
  assert.equal(answer, undefined);
});

test("it resolves with undefined once claude has ended, as when it isn't installed", async () => {
  // Given
  const cli = new SilentClaudeCli();
  const claude = new LookupClaude(cli);

  // When
  const asked = claude.ask({ subtype: 'initialize' });
  cli.emit('error', new Error('spawn claude ENOENT'));
  const answers = [await asked, await claude.ask({ subtype: 'mcp_status' })];

  // Then
  assert.deepEqual(answers, [undefined, undefined]);
});

test("it lets claude end, and resolves with undefined, when claude hasn't answered in time", async (t) => {
  // Given
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const cli = new SilentClaudeCli();
  const claude = new LookupClaude(cli);

  // When
  const asked = claude.ask({ subtype: 'initialize' });
  t.mock.timers.tick(LookupClaude.ANSWER_MS);
  const answer = await asked;

  // Then
  assert.deepEqual({ answer, closed: cli.closed }, { answer: undefined, closed: 1 });
});
