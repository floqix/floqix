// Tests for the MCP servers your Claude Code settings block (deniedMcpServers.main.ts),
// each on a settings file of its own, in a temporary folder.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test, type TestContext } from 'node:test';
import { DeniedMcpServers } from './deniedMcpServers.main.ts';

// A settings file in a temporary folder of the test's own, holding text when it's given,
// and otherwise not there yet.
function settingsFile(t: TestContext, text?: string) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-test-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const file = path.join(folder, 'settings.json');
  if (text !== undefined) fs.writeFileSync(file, text);
  return file;
}

// The settings in file, as JSON.
function settingsIn(file: string): unknown {
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

test('blocking a server adds it to the list, keeping the rest of the settings as they were', (t) => {
  // Given
  const file = settingsFile(t, JSON.stringify({ env: { EFFORT: 'max' }, model: 'opus' }));

  // When
  DeniedMcpServers.add(file, 'claude.ai Gmail');

  // Then
  assert.deepEqual(settingsIn(file), { env: { EFFORT: 'max' }, model: 'opus', deniedMcpServers: [{ serverName: 'claude.ai Gmail' }] });
});

test('blocking a server makes the settings file when there is none', (t) => {
  // Given
  const file = settingsFile(t);

  // When
  DeniedMcpServers.add(file, 'claude.ai Gmail');

  // Then
  assert.equal(fs.readFileSync(file, 'utf8'), '{\n  "deniedMcpServers": [\n    {\n      "serverName": "claude.ai Gmail"\n    }\n  ]\n}\n');
});

test('blocking a server the settings block already leaves the list as it was', (t) => {
  // Given
  const file = settingsFile(t, JSON.stringify({ deniedMcpServers: [{ serverName: 'claude.ai Gmail' }] }));

  // When
  DeniedMcpServers.add(file, 'claude.ai Gmail');

  // Then
  assert.deepEqual(settingsIn(file), { deniedMcpServers: [{ serverName: 'claude.ai Gmail' }] });
});

test('putting a server back takes it off the list, and the list out of the settings once it is empty', (t) => {
  // Given
  const file = settingsFile(t, JSON.stringify({ model: 'opus', deniedMcpServers: [{ serverName: 'claude.ai Gmail' }] }));

  // When
  DeniedMcpServers.remove(file, 'claude.ai Gmail');

  // Then
  assert.deepEqual(settingsIn(file), { model: 'opus' });
});

test('putting a server back keeps the entries for other servers, and those naming a command or an address', (t) => {
  // Given
  const entries = [{ serverName: 'claude.ai Gmail' }, { serverUrl: 'https://mcp.example.com/*' }, { serverName: 'claude.ai Linear' }];
  const file = settingsFile(t, JSON.stringify({ deniedMcpServers: entries }));

  // When
  DeniedMcpServers.remove(file, 'claude.ai Gmail');

  // Then
  assert.deepEqual(settingsIn(file), { deniedMcpServers: [{ serverUrl: 'https://mcp.example.com/*' }, { serverName: 'claude.ai Linear' }] });
});

test("settings that aren't a JSON object aren't changed, saying why", (t) => {
  // Given
  const file = settingsFile(t, '{ "model": "opus", }');

  // When
  const adding = () => DeniedMcpServers.add(file, 'claude.ai Gmail');

  // Then
  assert.throws(adding, /aren't the JSON object Claude Code reads, so Floqix left them as they are/);
});

test("settings whose list isn't a list aren't changed, saying why", (t) => {
  // Given
  const file = settingsFile(t, JSON.stringify({ deniedMcpServers: 'claude.ai Gmail' }));

  // When
  const adding = () => DeniedMcpServers.add(file, 'claude.ai Linear');

  // Then
  assert.throws(adding, /deniedMcpServers in your Claude Code settings isn't a list/);
});

test('the names blocked are those the entries name, each once, leaving out a command', (t) => {
  // Given
  const entries = [{ serverName: 'claude.ai Gmail' }, { serverCommand: ['npx', 'tool'] }, { serverName: 'notes-db' }, { serverName: 'claude.ai Gmail' }];
  const file = settingsFile(t, JSON.stringify({ deniedMcpServers: entries }));

  // When
  const names = DeniedMcpServers.names(file);

  // Then
  assert.deepEqual(names, ['claude.ai Gmail', 'notes-db']);
});

test("no names are blocked when the settings can't be read", (t) => {
  // Given
  const file = settingsFile(t, 'not JSON');

  // When
  const names = DeniedMcpServers.names(file);

  // Then
  assert.deepEqual(names, []);
});

test("your settings are in ~/.claude, or in the folder CLAUDE_CONFIG_DIR names", () => {
  // Given
  const home = path.join(os.tmpdir(), 'home');
  const config = path.join(os.tmpdir(), 'claude-config');

  // When
  const files = [DeniedMcpServers.settingsFile({}, home), DeniedMcpServers.settingsFile({ CLAUDE_CONFIG_DIR: config }, home)];

  // Then
  assert.deepEqual(files, [path.join(home, '.claude', 'settings.json'), path.join(config, 'settings.json')]);
});
