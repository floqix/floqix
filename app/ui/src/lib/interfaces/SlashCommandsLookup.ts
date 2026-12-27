import type { SlashCommand } from './SlashCommand.ts';

// The slash commands a chat has, as its text box asks for them (see
// ClaudeBridge.slashCommands): commands, left out when claude couldn't say, as while the
// session's host is offline.
export interface SlashCommandsLookup {
  commands?: SlashCommand[];
}
