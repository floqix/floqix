// Tests for reading and writing your Claude Code settings file (claudeSettingsFile.main.ts),
// each on a file of its own, in a temporary folder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { ClaudeSettingsFile } from './claudeSettingsFile.main.ts';

// A settings file in a temporary folder of the test's own, holding text when it's given,
// and otherwise not there yet.
function settingsFile(t: TestContext, text?: string) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'settings.json');
  if (text !== undefined) fs.writeFileSync(file, text);
  return file;
}

test("settings that aren't a JSON object can't be read, saying why", (t) => {
  // Given
  const file = settingsFile(t, '{ "model": "opus", }');

  // When
  const reading = () => ClaudeSettingsFile.read(file);

  // Then
  assert.throws(reading, /aren't the JSON object Claude Code reads, so Floqix left them as they are/);
});

test('a settings file that is not there holds no settings', (t) => {
  // Given
  const file = settingsFile(t);

  // When
  const settings = ClaudeSettingsFile.read(file);

  // Then
  assert.deepEqual(settings, {});
});

test('settings written are read back as they were', (t) => {
  // Given
  const file = settingsFile(t);
  const settings = { env: { EFFORT: 'max' }, model: 'opus' };

  // When
  ClaudeSettingsFile.write(file, settings);

  // Then
  assert.deepEqual(ClaudeSettingsFile.read(file), settings);
});

test("your settings are in ~/.claude, or in the folder CLAUDE_CONFIG_DIR names", () => {
  // Given
  const home = path.join(os.tmpdir(), 'home');
  const config = path.join(os.tmpdir(), 'claude-config');

  // When
  const files = [ClaudeSettingsFile.path({}, home), ClaudeSettingsFile.path({ CLAUDE_CONFIG_DIR: config }, home)];

  // Then
  assert.deepEqual(files, [path.join(home, '.claude', 'settings.json'), path.join(config, 'settings.json')]);
});
