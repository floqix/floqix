// Tests for telling the page what a chat's claude works with, and which model writes Claude's
// answer (settingsReporter.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SettingsInUse } from '../../../../../lib/bridge.ts';
import type { StreamMessage } from '../../../../../lib/claude-client/interfaces/StreamMessage.main.ts';
import type { SwitchableClaude } from './interfaces/SwitchableClaude.main.ts';
import { SettingsReporter } from './settingsReporter.main.ts';
import { SettingsSwitcher } from './settingsSwitcher.main.ts';

// A claude that says it works with model, by its ID, at High, and switches to whatever it's
// asked to.
class SayingClaude implements SwitchableClaude {
  model: string;

  constructor(model: string) {
    this.model = model;
  }

  async settings() {
    return { applied: { model: this.model, effort: 'high' } };
  }

  async initializationResult() {
    return {};
  }

  async setPermissionMode() {
    return undefined;
  }

  async setModel() {
    return undefined;
  }

  async applyFlagSettings() {
    return undefined;
  }
}

// A reporter for a claude that says it works with model, by its ID, and all that it tells the
// page (told): the model claude works with, with the one that writes Claude's answer when
// that's another, such as 'Opus 5.5, written by Sonnet 5.5', or 'ended'.
function reporting(model = 'claude-opus-5-5') {
  const claude = new SayingClaude(model);
  const told: string[] = [];
  const reporter = new SettingsReporter(new SettingsSwitcher(claude, 'default', {}), (inUse) => told.push(shown(inUse)));
  return { claude, reporter, told };
}

function shown(inUse?: SettingsInUse) {
  if (!inUse) return 'ended';
  return inUse.writer === undefined ? inUse.settings.model : `${inUse.settings.model}, written by ${inUse.writer}`;
}

// What claude prints as it starts a turn on model, as it falls back to model, as model has
// written one of Claude's messages, and as the turn ends.
function started(model: string): StreamMessage {
  return { type: 'system', subtype: 'init', model };
}

function fellBack(model: string): StreamMessage {
  return { type: 'system', subtype: 'model_fallback', fallback_model: model };
}

function wrote(model: string): StreamMessage {
  return { type: 'assistant', message: { model, content: [] } };
}

const ENDED: StreamMessage = { type: 'result' };

test('while the model claude works with writes the answer, the page is told of it once', async () => {
  // Given
  const { reporter, told } = reporting();
  await reporter.report();

  // When
  for (const message of [started('claude-opus-5-5'), wrote('claude-opus-5-5')]) reporter.read(message);

  // Then
  assert.deepEqual(told, ['Opus 5.5']);
});

test('the page is told of the model claude falls back to as claude says so, and of the first again once the turn has ended', async () => {
  // Given
  const { reporter, told } = reporting();
  await reporter.report();

  // When
  for (const message of [started('claude-opus-5-5'), fellBack('claude-sonnet-5-5'), wrote('claude-sonnet-5-5'), ENDED]) reporter.read(message);
  await reporter.report();

  // Then
  assert.deepEqual(told, ['Opus 5.5', 'Opus 5.5, written by Sonnet 5.5', 'Opus 5.5']);
});

test("a turn that starts on another model, as a skill's own, is told of, even when it starts before claude has said what it works with", async () => {
  // Given
  const { reporter, told } = reporting();

  // When
  const reported = reporter.report();
  reporter.read(started('claude-haiku-5-5'));
  await reported;

  // Then
  assert.deepEqual(told, ['Opus 5.5, written by Haiku 5.5']);
});

test("the page is told of each model that writes Claude's messages in a turn, as when Claude enters Plan mode and leaves it", async () => {
  // Given
  const { reporter, told } = reporting('claude-haiku-5-5');
  await reporter.report();

  // When
  for (const model of ['claude-haiku-5-5', 'claude-sonnet-5-5', 'claude-sonnet-5-5', 'claude-haiku-5-5']) reporter.read(wrote(model));

  // Then
  assert.deepEqual(told, ['Haiku 5.5', 'Haiku 5.5, written by Sonnet 5.5', 'Haiku 5.5']);
});

test("where claude has a gateway's name for its model, only what claude says of the turn itself counts", async () => {
  // Given
  const { reporter, told } = reporting('my-company-opus');
  await reporter.report();

  // When
  for (const message of [started('my-company-opus'), wrote('claude-opus-5-5'), fellBack('my-company-sonnet'), wrote('claude-sonnet-5-5')]) reporter.read(message);

  // Then
  assert.deepEqual(told, ['my-company-opus', 'my-company-opus, written by my-company-sonnet']);
});

test("a chat that starts over is told of the model that writes Claude's answer too", async () => {
  // Given
  const { reporter } = reporting();
  await reporter.report();
  reporter.read(fellBack('claude-sonnet-5-5'));

  // When
  const inUse = reporter.inUse();

  // Then
  assert.equal(shown(inUse), 'Opus 5.5, written by Sonnet 5.5');
});

test('once claude has ended, the page is told so once, and nothing more, whatever claude still says', async () => {
  // Given
  const { reporter, told } = reporting();
  await reporter.report();

  // When
  const reported = reporter.report();
  reporter.end();
  reporter.end();
  reporter.read(fellBack('claude-sonnet-5-5'));
  await reported;

  // Then
  assert.deepEqual({ told, inUse: reporter.inUse() }, { told: ['Opus 5.5', 'ended'], inUse: undefined });
});
