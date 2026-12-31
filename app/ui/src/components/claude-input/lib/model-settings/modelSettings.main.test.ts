// Tests for what claude says of the model and effort level it works with where it's started
// (modelSettings.main.ts), first with one that answers as the test says, and then with the
// claude that's installed, which says without calling the model, and has a config folder of the
// test's own in place of yours. Those are skipped where claude isn't installed. npm test runs
// them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import type { TestContext } from 'node:test';
import { ChildProcessClaudeCli } from '../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../lib/claude-client/claudeClient.main.ts';
import { RecordingClaudeCli } from '../../../../lib/claude-client/recordingClaudeCli.main.ts';
import { TestClaudeProcess } from '../../../../lib/claude-client/testClaudeProcess.main.ts';
import { TestEnvironment } from '../../../../lib/claude-client/testEnvironment.main.ts';
import { ModelPicks } from '../modelPicks.main.ts';
import { PickedEffort } from '../pickedEffort.main.ts';
import { ModelSettings } from './modelSettings.main.ts';

// A claude that works with Opus 5.5 at Max. It switches to another effort level when it's asked
// to, unless it stays at Max whichever it's asked for, or can't switch, and says why (problem).
class ClaudeAtMax extends RecordingClaudeCli<{ request: { subtype: string; settings?: { effortLevel: string } } }> {
  private readonly stays: boolean;
  private readonly problem?: string;
  private effort = 'max';

  constructor({ stays = false, problem }: { stays?: boolean; problem?: string } = {}) {
    super();
    this.stays = stays;
    this.problem = problem;
  }

  override write(text: string) {
    super.write(text);
    const asked = this.written.at(-1)?.request.settings?.effortLevel;
    if (asked !== undefined && this.problem !== undefined) return this.answer({ subtype: 'error', error: this.problem });
    if (asked !== undefined && !this.stays) this.effort = asked;
    this.answer({ subtype: 'success', response: { models: [], applied: { model: 'claude-opus-5-5', effort: this.effort } } });
  }
}

// The claude that's installed, started with args in a config folder of the test's own, whose
// settings and whose environment both set the effort level to Max.
function installedClaude(t: TestContext, args: string[] = []) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-model-settings-'));
  const env = { CLAUDE_CODE_EFFORT_LEVEL: 'max' };
  fs.writeFileSync(path.join(folder, 'settings.json'), JSON.stringify({ env }));
  const cli = TestEnvironment.during({ ...env, CLAUDE_CONFIG_DIR: folder }, () => new ChildProcessClaudeCli([...ClaudeClient.ARGS, '--strict-mcp-config', ...args], folder));
  // claude still writes to its config folder as it ends.
  const closed = new Promise((resolve) => cli.on('close', resolve));
  t.after(async () => {
    await closed;
    fs.rmSync(folder, { recursive: true, force: true });
  });
  return cli;
}

test('the effort level that claude works at comes with the model it works with', async () => {
  // Given
  const cli = new ClaudeAtMax();

  // When
  const { options } = await ModelSettings.options(cli);

  // Then
  assert.deepEqual(options, { settings: { model: 'Opus 5.5', effort: 'max' }, effortLocked: false, choices: [] });
});

test('an effort level that claude stays at, whichever is picked, is locked', async () => {
  // Given
  const cli = new ClaudeAtMax({ stays: true });

  // When
  const { options } = await ModelSettings.options(cli);

  // Then
  assert.equal(options?.effortLocked, true);
});

test('the effort level of a claude too old to switch it as it runs is not taken for locked, as it can start at another', async () => {
  // Given
  const cli = new ClaudeAtMax({ problem: 'Unsupported control request subtype: apply_flag_settings' });

  // When
  const { options } = await ModelSettings.options(cli);

  // Then
  assert.equal(options?.effortLocked, false);
});

test('claude that ends before it has said gives no options', async () => {
  // Given
  const cli = new RecordingClaudeCli();
  const asked = ModelSettings.options(cli);

  // When
  cli.emit('close', 1, null);
  const answer = await asked;

  // Then
  assert.deepEqual(answer, {});
});

test('the model that claude works with is given by its ID, with its effort level', async () => {
  // Given
  const cli = new ClaudeAtMax();

  // When
  const applied = await ModelSettings.applied(cli);

  // Then
  assert.deepEqual(applied, { model: 'claude-opus-5-5', effort: 'max' });
});

test('the installed claude works at the effort level that CLAUDE_CODE_EFFORT_LEVEL sets, and another can be picked as it runs', { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const cli = installedClaude(t);

  // When
  const { options } = await ModelSettings.options(cli);

  // Then
  assert.deepEqual({ effort: options?.settings.effort, locked: options?.effortLocked }, { effort: 'max', locked: false });
});

test('the installed claude starts at the effort level picked, whatever CLAUDE_CODE_EFFORT_LEVEL sets', { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const cli = installedClaude(t, [...ModelPicks.args({ effort: 'low' }), '--settings', JSON.stringify(PickedEffort.startSettings('low'))]);

  // When
  const { effort } = await ModelSettings.applied(cli);

  // Then
  assert.equal(effort, 'low');
});
