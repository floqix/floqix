// Tests for switching a chat's claude, as it runs, to the permission mode, model and effort level
// that each message goes with (settingsSwitcher.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { ModelPick } from '../../../../../lib/bridge.ts';
import type { InitializeReply } from '../../../../../lib/claude-client/interfaces/InitializeReply.main.ts';
import type { SettingsReply } from '../../../../../lib/claude-client/interfaces/SettingsReply.main.ts';
import { PickedEffort } from '../../pickedEffort.main.ts';
import { SettingsSwitcher } from './settingsSwitcher.main.ts';

// A claude that offers two models, keeps what it's asked to switch to, in order (asked), whose
// settings say what effective gives, and the model and effort level it applies (applied), as
// one of its own commands may switch them, and which can't switch, saying why (problem), when
// it's given.
class SwitchedClaude {
  private static readonly START: InitializeReply = {
    models: [
      { value: 'default', displayName: 'Default', resolvedModel: 'claude-opus-5-5' },
      { value: 'sonnet', displayName: 'Sonnet 5.5', resolvedModel: 'claude-sonnet-5-5' },
    ],
  };

  readonly asked: unknown[] = [];
  applied: { model?: string; effort?: string } = { model: 'claude-opus-5-5', effort: 'high' };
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
    return { effective: this.effective, applied: this.applied };
  }

  async initializationResult() {
    return SwitchedClaude.START;
  }
}

// What claude is asked to switch to for the first two messages in a session that it goes on in,
// with neither a model nor an effort level picked, when it has taken the session up on model,
// and a claude that starts there now works with starting, or doesn't say.
async function resumed(claude: SwitchedClaude, model: string, starting?: string) {
  claude.applied = { ...claude.applied, model };
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK, { resumes: true, starting: async () => ({ model: starting }) });
  await settings.switchPick(NO_PICK);
  await settings.switchPick(NO_PICK);
  return claude.asked;
}

// A chat's settings as claude says them when it's asked before a message whose command,
// /name with args, switches what it applies to applied, and then once it has run it. claude
// works with pick, and applies Opus 5.5 at High, or the model before, until then.
async function afterCommand(name: string, args: string, applied: { model?: string; effort?: string }, pick: ModelPick = NO_PICK, before?: string) {
  const claude = new SwitchedClaude();
  if (before) claude.applied = { ...claude.applied, model: before };
  const settings = new SettingsSwitcher(claude, 'default', pick);
  await settings.inUse();
  claude.applied = applied;
  settings.commandRan({ command: name, args });
  return { inUse: await settings.inUse(), settings, claude };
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
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK, { host: { runsAsRoot: () => true } });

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
  assert.deepEqual({ asked: claude.asked, pick: settings.pick() }, { asked: [PickedEffort.switchSettings('high')], pick: { model: 'opus', effort: 'high' } });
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

test("a chat that no longer picks a model goes to the one that a claude which starts there now works with, as the environment there names it", async () => {
  // Given
  const claude = new SwitchedClaude({ effective: { model: 'opus' } });
  const settings = new SettingsSwitcher(claude, 'default', { model: 'sonnet' }, { starting: async () => ({ model: 'claude-opus-4-8' }) });

  // When
  await settings.switchPick(NO_PICK);

  // Then
  assert.deepEqual(claude.asked, [{ model: 'claude-opus-4-8' }]);
});

test("a chat that no longer picks an effort level goes to the one that a claude which starts there now works at, with the chat's model", async () => {
  // Given
  const claude = new SwitchedClaude();
  const starting = async (model?: string) => ({ effort: model === 'sonnet' ? 'max' : 'medium' });
  const settings = new SettingsSwitcher(claude, 'default', { model: 'sonnet', effort: 'high' }, { starting });

  // When
  await settings.switchPick({ model: 'sonnet' });

  // Then
  assert.deepEqual(claude.asked, [PickedEffort.switchSettings('max')]);
});

// claude resets the level only for null. For a level that's left out, it answers that it did as
// asked, and keeps the one it had.
test("where no claude says what it would start at, a chat that no longer picks an effort level goes to the model's own default, which claude takes as null", async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', { effort: 'high' });

  // When
  await settings.switchPick(NO_PICK);

  // Then
  assert.deepEqual(claude.asked, [{ env: { CLAUDE_CODE_EFFORT_LEVEL: '' }, effortLevel: null }]);
});

test("claude that takes a session up on another model than Claude Code's settings give is switched to theirs, once", async () => {
  // Given
  const claude = new SwitchedClaude({ effective: { model: 'sonnet' } });

  // When
  const asked = await resumed(claude, 'claude-opus-4-8', 'claude-sonnet-5-5');

  // Then
  assert.deepEqual(asked, [{ model: 'sonnet' }]);
});

test("claude that couldn't be switched from the model it takes a session up on is asked again for the next message", async () => {
  // Given
  const claude = new SwitchedClaude({ effective: { model: 'sonnet' }, problem: 'Network error.' });

  // When
  const asked = await resumed(claude, 'claude-opus-4-8', 'claude-sonnet-5-5');

  // Then
  assert.deepEqual(asked, [{ model: 'sonnet' }, { model: 'sonnet' }]);
});

test("claude that takes a session up on the model Claude Code's settings give isn't switched", async () => {
  // Given
  const claude = new SwitchedClaude({ effective: { model: 'sonnet' } });

  // When
  const asked = await resumed(claude, 'claude-sonnet-5-5', 'claude-sonnet-5-5');

  // Then
  assert.deepEqual(asked, []);
});

test('claude that takes a session up on the model that the environment there names keeps it, whatever the settings name', async () => {
  // Given
  const claude = new SwitchedClaude({ effective: { model: 'sonnet' } });

  // When
  const asked = await resumed(claude, 'claude-opus-4-8', 'claude-opus-4-8');

  // Then
  assert.deepEqual(asked, []);
});

test("claude keeps the model it takes a session up on where no claude says what it would start with", async () => {
  // Given
  const claude = new SwitchedClaude({ effective: { model: 'sonnet' } });

  // When
  const asked = await resumed(claude, 'claude-opus-4-8');

  // Then
  assert.deepEqual(asked, []);
});

test("where Claude Code's settings name no model, claude that takes a session up on another is switched to its own default", async () => {
  // Given
  const claude = new SwitchedClaude();

  // When
  const asked = await resumed(claude, 'claude-sonnet-5-5', 'claude-opus-5-5');

  // Then
  assert.deepEqual(asked, [{ model: 'default' }]);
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

test('claude says the model it works with by its name, with the pick it works with', async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', { effort: 'high' });

  // When
  const inUse = await settings.inUse();

  // Then
  assert.deepEqual({ model: inUse?.settings.model, effort: inUse?.settings.effort, pick: inUse?.pick }, { model: 'Opus 5.5', effort: 'high', pick: { effort: 'high' } });
});

test('what claude says it works with before a command has switched anything is no switch', async () => {
  // Given
  const settings = new SettingsSwitcher(new SwitchedClaude(), 'default', NO_PICK);

  // When
  const inUse = await settings.inUse();

  // Then
  assert.equal(inUse?.switched, undefined);
});

test('/effort that switches the effort level makes it the pick, as a switch of its own', async () => {
  // Given
  const applied = { model: 'claude-opus-5-5', effort: 'max' };

  // When
  const { inUse } = await afterCommand('effort', 'max', applied);

  // Then
  const { pick, switched } = inUse ?? {};
  assert.deepEqual({ pick, from: switched?.from, to: switched?.to }, { pick: { effort: 'max' }, from: NO_PICK, to: { effort: 'max' } });
});

test("/effort auto makes the model's own default the pick, as what a chat starts at may be another", async () => {
  // Given
  const applied = { model: 'claude-opus-5-5', effort: 'medium' };

  // When
  const { inUse } = await afterCommand('effort', 'auto', applied, { effort: 'high' });

  // Then
  assert.deepEqual(inUse?.pick, { effort: 'medium' });
});

test('/model keeps the name of the model it was given, as the model picker would', async () => {
  // Given
  const applied = { model: 'claude-sonnet-5-5', effort: 'high' };

  // When
  const { inUse } = await afterCommand('model', ' sonnet ', applied);

  // Then
  assert.deepEqual(inUse?.pick, { model: 'sonnet' });
});

test('/model default leaves no model picked', async () => {
  // Given
  const applied = { model: 'claude-opus-5-5', effort: 'high' };

  // When
  const { inUse } = await afterCommand('model', 'default', applied, { model: 'sonnet' }, 'claude-sonnet-5-5');

  // Then
  assert.deepEqual(inUse?.pick, { model: undefined });
});

test('a command that switches nothing, such as /model with a model claude doesn\'t know, leaves the pick as it was', async () => {
  // Given
  const applied = { model: 'claude-opus-5-5', effort: 'high' };

  // When
  const { inUse } = await afterCommand('model', 'opus5.6', applied, { model: 'opus' });

  // Then
  assert.deepEqual({ pick: inUse?.pick, switched: inUse?.switched }, { pick: { model: 'opus' }, switched: undefined });
});

test('before /effort with a level, claude goes on at the level it works at as at one picked, which the command can switch', async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK);

  // When
  await settings.readyFor('/effort low');

  // Then
  assert.deepEqual(claude.asked, [PickedEffort.switchSettings('high')]);
});

test("once claude has said which level it works at, it's told of /effort before a message that doesn't wait for that", async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', NO_PICK);
  await settings.inUse();

  // When
  void settings.readyFor('/effort low');
  const askedAtOnce = [...claude.asked];

  // Then
  assert.deepEqual(askedAtOnce, [PickedEffort.switchSettings('high')]);
});

test("no other message has claude told anything first, nor /effort alone, or with a level picked in the chat", async () => {
  // Given
  const [unpicked, picked] = [new SwitchedClaude(), new SwitchedClaude()];
  const settings = new SettingsSwitcher(unpicked, 'default', NO_PICK);
  const settingsOfPicked = new SettingsSwitcher(picked, 'default', { effort: 'high' });

  // When
  for (const content of ['Tidy the notes', '/effort', '/model opus', 'What does /effort low do?', [{ type: 'text', text: '/effort low' }]]) await settings.readyFor(content);
  await settingsOfPicked.readyFor('/effort low');

  // Then
  assert.deepEqual([unpicked.asked, picked.asked], [[], []]);
});

test('a message queued behind a command goes with the level picked for it since the command was sent', async () => {
  // Given
  const { settings, claude } = await afterCommand('effort', 'low', { model: 'claude-opus-5-5', effort: 'low' }, { effort: 'high' });

  // When
  await settings.switchPick({ effort: 'medium' });

  // Then
  assert.deepEqual(claude.asked, [PickedEffort.switchSettings('medium')]);
});

test('a message that goes with the level from before a command, picked again since, switches claude back to it', async () => {
  // Given
  const { inUse, settings, claude } = await afterCommand('effort', 'low', { model: 'claude-opus-5-5', effort: 'low' }, { effort: 'high' });

  // When
  await settings.switchPick({ effort: 'high', afterSwitch: inUse?.switched?.id });

  // Then
  assert.deepEqual(claude.asked, [PickedEffort.switchSettings('high')]);
});

test('a message queued behind a command goes with what the command switched claude to, even when it goes before claude has said what that is', async () => {
  // Given
  const claude = new SwitchedClaude();
  const settings = new SettingsSwitcher(claude, 'default', { effort: 'high' });
  await settings.inUse();
  claude.applied = { model: 'claude-opus-5-5', effort: 'low' };
  settings.commandRan({ command: 'effort', args: 'low' });
  void settings.inUse();

  // When
  await settings.switchPick({ effort: 'high' });

  // Then
  assert.deepEqual({ asked: claude.asked, pick: settings.pick() }, { asked: [], pick: { effort: 'low' } });
});
