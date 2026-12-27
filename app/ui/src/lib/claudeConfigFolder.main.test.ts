// Tests for where Claude Code's own folder is (claudeConfigFolder.main.ts).
import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { ClaudeConfigFolder } from './claudeConfigFolder.main.ts';

test("Claude Code's folder is .claude in your home folder", () => {
  // Given
  const home = path.resolve('home-of-test');

  // When
  const folders = [ClaudeConfigFolder.path({}, home), ClaudeConfigFolder.path({ CLAUDE_CONFIG_DIR: ' ' }, home)];

  // Then
  assert.deepEqual(folders, [path.join(home, '.claude'), path.join(home, '.claude')]);
});

test("Claude Code's folder is the one CLAUDE_CONFIG_DIR names, when it's set", () => {
  // Given
  const env = { CLAUDE_CONFIG_DIR: path.resolve('elsewhere') };

  // When
  const folder = ClaudeConfigFolder.path(env, path.resolve('home-of-test'));

  // Then
  assert.equal(folder, path.resolve('elsewhere'));
});
