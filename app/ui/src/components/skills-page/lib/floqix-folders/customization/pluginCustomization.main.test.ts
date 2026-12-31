// Tests for which plugins are copied to your projects (pluginCustomization.main.ts).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { Plugin } from '../../../../../lib/bridge.ts';
import { PluginCustomization } from './pluginCustomization.main.ts';

// A plugin you've installed, but for what plugin says of it.
function pluginOf(plugin: Partial<Plugin>): Plugin {
  const contents = { skills: [], commands: [], agents: [], mcpServers: [], hooks: false };
  return { id: 'review@acme', name: 'review', description: '', marketplace: 'acme', builtIn: false, enabled: true, scope: 'user', place: 'acme', locked: false, folder: '/plugins/review', contents, ...plugin };
}

test('the plugins you installed are copied, disabled ones too, but not those built in or managed', () => {
  // Given
  const plugins = [
    pluginOf({ id: 'review@acme' }),
    pluginOf({ id: 'off@acme', enabled: false }),
    pluginOf({ id: 'verbs@builtin', builtIn: true, folder: undefined }),
    pluginOf({ id: 'notes@acme', scope: 'managed' }),
  ];

  // When
  const copied = PluginCustomization.installedByYou(plugins);

  // Then
  assert.deepEqual(
    copied.map((plugin) => ({ name: plugin.name, enabled: plugin.isEnabled() })),
    [{ name: 'review@acme', enabled: true }, { name: 'off@acme', enabled: false }],
  );
});
