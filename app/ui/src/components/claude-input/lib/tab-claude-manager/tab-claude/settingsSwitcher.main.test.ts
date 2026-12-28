// Tests for switching a chat's claude, as it runs, to the permission mode, model and effort level
// that each message goes with (settingsSwitcher.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SettingsReply } from '../../../../../lib/claude-client/interfaces/SettingsReply.main.ts';
import { SettingsSwitcher } from './settingsSwitcher.main.ts';

// A claude that keeps what it's asked to switch to, in order (asked), whose settings say what
// effective gives, and which can't switch, saying why (problem), when it's given.
class SwitchedClaude {
  readonly asked: unknown[] = [];
  private readonly effective: SettingsReply['effective'];
  private readonly problem?: string;

  constructor({ effective, problem }: { effective?: SettingsReply['effective']; problem?: string } = {}) {
    this.effective = effective;
    this.problem = problem;
  }

  async setPermissionMode(mode: string) {
    this.asked.push({ mode });
    return this.problem;
  }

  async setModel(model: string) {
    this.asked.push({ model });
    return this.problem;
  }

  async applyFlagSettings(settings: object) {
    this.asked.push(settings);
    return this.problem;
  }

  async settings() {
    return { effective: this.effective };
  }
}

const NO_PICK = {};

test('a message in another permission mode switches claude to it, by its own name for it', async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'plan', NO_PICK);

  // When
  const problem = await settings.switchMode('manual');

  // Then
  assert.deepEqual({ problem, asked: claude.asked, mode: settings.mode() }, { problem: undefined, asked: [{ mode: 'default' }], mode: 'default' });
});

test("a message in the mode claude works in already doesn't ask it to switch", async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK);

  // When
  await settings.switchMode('manual');

  // Then
  assert.deepEqual(claude.asked, []);
});

test("a mode claude couldn't switch to says why, and claude still works in the one it had", async () => {
  // Given
  const claude = new SwitchedClaude({ problem: 'Bypass Permissions is disabled by your organization.' });
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK);

  // When
  const problem = await settings.switchMode('bypassPermissions');

  // Then
  const expected = "Claude couldn't switch permission modes: Bypass Permissions is disabled by your organization.";
  assert.deepEqual({ problem, mode: settings.mode() }, { problem: expected, mode: 'default' });
});

test("claude that runs as root isn't asked for Bypass Permissions, which it doesn't allow then", async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK, { runsAsRoot: () => true });

  // When
  const problem = await settings.switchMode('bypassPermissions');

  // Then
  assert.deepEqual({ saysWhy: problem?.startsWith("Claude Code doesn't allow Bypass Permissions as root"), asked: claude.asked }, { saysWhy: true, asked: [] });
});

test('only what differs in what is picked for a message is switched', async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', { model: 'opus' });

  // When
  await settings.switchPick({ model: 'opus', effort: 'high' });

  // Then
  assert.deepEqual({ asked: claude.asked, pick: settings.pick() }, { asked: [{ effortLevel: 'high' }], pick: { model: 'opus', effort: 'high' } });
});

test("a chat that no longer picks a model goes back to the one Claude Code's settings name, or else to claude's own", async () => {
  // Given
  const claudes = [new SwitchedClaude({ effective: { model: 'opus[1m]' } }), new SwitchedClaude()];
  const settings = claudes.map((claude) => new SettingsSwitcher(claude, 'default', { model: 'sonnet' }));

  // When
  for (const each of settings) await each.switchPick(NO_PICK);

  // Then
  assert.deepEqual(claudes.map((claude) => claude.asked), [[{ model: 'opus[1m]' }], [{ model: 'default' }]]);
});

// claude resets the level only for null. For a level that's left out, it answers that it did as
// asked, and keeps the one it had.
test("a chat that no longer picks an effort level goes back to the one Claude Code's settings give, which claude takes as null", async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', { effort: 'high' });

  // When
  await settings.switchPick(NO_PICK);

  // Then
  assert.deepEqual(claude.asked, [{ effortLevel: null }]);
});

test("a model claude couldn't switch to says why, and the effort level isn't switched either", async () => {
  // Given
  const claude = new SwitchedClaude({ problem: 'it gave no reason.' });
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK);

  // When
  const problem = await settings.switchPick({ model: 'opus', effort: 'high' });

  // Then
  const expected = { problem: "Claude couldn't switch to opus: it gave no reason.", asked: [{ model: 'opus' }], pick: NO_PICK };
  assert.deepEqual({ problem, asked: claude.asked, pick: settings.pick() }, expected);
});
