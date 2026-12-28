// Tests for what claude says of the model and effort level it works with where it's started
// (modelSettings.main.ts), first with one that answers as the test says, and then with the
// claude that's installed, which says without calling the model, and has a config folder of the
// test's own in place of yours. That test is skipped where claude isn't installed. npm test
// runs them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { ChildProcessClaudeCli } from '../../../../lib/claude-cli/childProcessClaudeCli.main.ts';
import { ClaudeClient } from '../../../../lib/claude-client/claudeClient.main.ts';
import type { SettingsEnv } from '../../../../lib/claude-client/interfaces/SettingsEnv.main.ts';
import { RecordingClaudeCli } from '../../../../lib/claude-client/recordingClaudeCli.main.ts';
import { TestClaudeProcess } from '../../../../lib/claude-client/testClaudeProcess.main.ts';
import { ModelSettings } from './modelSettings.main.ts';

// A claude that works with Opus 5.5 at Max, whose settings set the environment variables env. It
// switches to another effort level when it's asked to, unless it stays at Max whichever it's
// asked for, or can't switch, and says why (problem).
class ClaudeAtMax extends RecordingClaudeCli<{ request: { subtype: string; settings?: { effortLevel: string } } }> {
  private readonly env: SettingsEnv;
  private readonly stays: boolean;
  private readonly problem?: string;
  private effort = 'max';

  constructor({ env = {}, stays = false, problem }: { env?: SettingsEnv; stays?: boolean; problem?: string } = {}) {
    super();
    this.env = env;
    this.stays = stays;
    this.problem = problem;
  }

  override write(text: string) {
    super.write(text);
    const asked = this.written.at(-1)?.request.settings?.effortLevel;
    if (asked !== undefined && this.problem !== undefined) return this.answer({ subtype: 'error', error: this.problem });
    if (asked !== undefined && !this.stays) this.effort = asked;
    this.answer({ subtype: 'success', response: { models: [], effective: { env: this.env }, applied: { model: 'claude-opus-5-5', effort: this.effort } } });
  }
}

// Sets the environment variable name to value, or unsets it when value is left out.
function setVariable(name: string, value?: string) {
  if (value === undefined) delete process.env[name];
  else process.env[name] = value;
}

// The claude that's installed, started in folder, which is its config folder too, in an
// environment that sets the effort level to effort, or doesn't when it's left out.
function installedClaude(folder: string, effort?: string) {
  const { CLAUDE_CONFIG_DIR: configBefore, CLAUDE_CODE_EFFORT_LEVEL: effortBefore } = process.env;
  setVariable('CLAUDE_CONFIG_DIR', folder);
  setVariable('CLAUDE_CODE_EFFORT_LEVEL', effort);
  const cli = new ChildProcessClaudeCli([...ClaudeClient.ARGS, '--strict-mcp-config'], folder);
  setVariable('CLAUDE_CONFIG_DIR', configBefore);
  setVariable('CLAUDE_CODE_EFFORT_LEVEL', effortBefore);
  return cli;
}

test('the effort level that claude works at comes with the model it works with', async () => {
  // Given
  const cli = new ClaudeAtMax();

  // When
  const { options } = await ModelSettings.options(cli);

  // Then
  assert.deepEqual(options, { settings: { model: 'Opus 5.5', effort: 'max', effortPinned: false }, choices: [] });
});

test("an effort level that claude stays at, whichever is picked, is pinned, though claude's settings don't say so", async () => {
  // Given
  const cli = new ClaudeAtMax({ stays: true });

  // When
  const { options } = await ModelSettings.options(cli);

  // Then
  assert.equal(options?.settings.effortPinned, true);
});

test('a claude too old to switch its effort level goes by what its settings say', async () => {
  // Given
  const cli = new ClaudeAtMax({ env: { CLAUDE_CODE_EFFORT_LEVEL: 'max' }, problem: 'Unsupported control request subtype: apply_flag_settings' });

  // When
  const { options } = await ModelSettings.options(cli);

  // Then
  assert.equal(options?.settings.effortPinned, true);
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

test('the model that claude works with is given by its ID', async () => {
  // Given
  const cli = new ClaudeAtMax();

  // When
  const model = await ModelSettings.appliedModel(cli);

  // Then
  assert.equal(model, 'claude-opus-5-5');
});

test("the installed claude's effort level is pinned once its environment sets it", { timeout: 60_000 }, async (t) => {
  // Given
  if (!(await TestClaudeProcess.isInstalled())) {
    t.skip('claude is not installed');
    return;
  }
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-model-settings-'));
  const claudes = [installedClaude(folder), installedClaude(folder, 'low')];
  // claude still writes to its config folder as it ends.
  const closed = claudes.map((cli) => new Promise((resolve) => cli.on('close', resolve)));
  t.after(async () => {
    await Promise.all(closed);
    fs.rmSync(folder, { recursive: true, force: true });
  });

  // When
  const answers = await Promise.all(claudes.map((cli) => ModelSettings.options(cli)));

  // Then
  assert.deepEqual(answers.map(({ options }) => options?.settings.effortPinned), [false, true]);
});
