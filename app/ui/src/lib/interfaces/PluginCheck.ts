import type { Plugin } from './Plugin.ts';

// What asking claude for its plugins found: the plugins, or why it couldn't say, in a
// sentence (problem), such as that Claude Code isn't installed. It has one or the other,
// never both.
export interface PluginCheck {
  plugins?: Plugin[];
  problem?: string;
}
