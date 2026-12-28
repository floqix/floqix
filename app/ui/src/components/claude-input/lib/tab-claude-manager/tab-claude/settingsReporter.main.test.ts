// Tests for telling the page what a chat's claude works with (settingsReporter.main.ts). npm
// test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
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
// page (told): the model claude works with, or 'ended'.
function reporting(model = 'claude-opus-5-5') {
  const claude = new SayingClaude(model);
  const told: string[] = [];
  const reporter = new SettingsReporter(new SettingsSwitcher(claude, 'default', {}), (inUse) => told.push(inUse?.settings.model ?? 'ended'));
  return { claude, reporter, told };
}

test('the page is told of the model claude says it works with each time it is asked', async () => {
  // Given
  const { claude, reporter, told } = reporting();
  await reporter.report();
  claude.model = 'claude-opus-4-8';

  // When
  await reporter.report();

  // Then
  assert.deepEqual(told, ['Opus 5.5', 'Opus 4.8']);
});

test('once claude has ended, the page is told so once, and nothing more, even when claude was asked before it ended', async () => {
  // Given
  const { reporter, told } = reporting();
  await reporter.report();

  // When
  const reported = reporter.report();
  reporter.end();
  reporter.end();
  await reported;

  // Then
  assert.deepEqual({ told, inUse: reporter.inUse() }, { told: ['Opus 5.5', 'ended'], inUse: undefined });
});
