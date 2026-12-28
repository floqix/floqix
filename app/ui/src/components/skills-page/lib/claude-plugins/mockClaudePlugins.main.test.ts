// Tests for the mock claude's plugins (mockClaudePlugins.main.ts), and through it what
// ClaudePlugins does alike for the real claude, as they're enabled, disabled and
// uninstalled.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { MockClaudePlugins } from './mockClaudePlugins.main.ts';

// The mock's plugin with the ID id, as the page lists it.
async function listed(mock: MockClaudePlugins, id: string) {
  const plugin = (await mock.check()).plugins?.find((each) => each.id === id);
  if (!plugin) throw new Error(`The mock has no plugin with the ID ${id}.`);
  return plugin;
}

test('a plugin disabled is listed as disabled', async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  await mock.setEnabled(await listed(mock, 'code-review@claude-plugins-official'), false);

  // Then
  assert.equal((await listed(mock, 'code-review@claude-plugins-official')).enabled, false);
});

test("a plugin that couldn't be loaded no longer says why once it's disabled", async () => {
  // Given
  const mock = new MockClaudePlugins();
  const failed = await listed(mock, 'changelog@acme-tools');

  // When
  await mock.setEnabled(failed, false);

  // Then
  const { loadErrors, ...rest } = failed;
  assert.deepEqual([loadErrors, await listed(mock, 'changelog@acme-tools')], [['Hook load failed: JSON Parse error: Unexpected EOF'], { ...rest, enabled: false }]);
});

test('a plugin uninstalled is gone from the list', async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  await mock.uninstall(await listed(mock, 'github@claude-plugins-official'));

  // Then
  const ids = (await mock.check()).plugins?.map((plugin) => plugin.id);
  assert.deepEqual(ids, ['changelog@acme-tools', 'code-review@claude-plugins-official', 'release-notes@acme-tools', 'cc-plugin-verbs@builtin', 'cc-plugin-you-should-know@builtin']);
});

test("a plugin built into Claude Code isn't uninstalled", async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  const change = await mock.uninstall(await listed(mock, 'cc-plugin-verbs@builtin'));

  // Then
  assert.deepEqual(change, { problem: "It's built into Claude Code, so it can't be uninstalled. Disable it instead." });
});

test("a plugin your organization manages isn't disabled", async () => {
  // Given
  const mock = new MockClaudePlugins();

  // When
  const change = await mock.setEnabled(await listed(mock, 'release-notes@acme-tools'), false);

  // Then
  assert.deepEqual(change, { problem: "Your organization manages it, so it can't be changed here." });
});
