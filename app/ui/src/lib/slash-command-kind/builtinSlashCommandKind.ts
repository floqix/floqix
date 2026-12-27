import { SlashCommandKind } from '@/lib/slash-command-kind/slashCommandKind';

// A slash command that comes with Claude Code.
export class BuiltinSlashCommandKind extends SlashCommandKind {
  readonly text = 'builtin';
  readonly label = 'Built-in';
}
