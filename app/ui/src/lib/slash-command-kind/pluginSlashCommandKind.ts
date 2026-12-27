import { SlashCommandKind } from '@/lib/slash-command-kind/slashCommandKind';

// A slash command that is a plugin's skill.
export class PluginSlashCommandKind extends SlashCommandKind {
  readonly text = 'plugin';
  readonly label = 'Plugin';
}
