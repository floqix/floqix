import type { SlashCommandKind } from '@/lib/slash-command-kind/slashCommandKind';
import { BuiltinSlashCommandKind } from '@/lib/slash-command-kind/builtinSlashCommandKind';
import { SkillSlashCommandKind } from '@/lib/slash-command-kind/skillSlashCommandKind';
import { PluginSlashCommandKind } from '@/lib/slash-command-kind/pluginSlashCommandKind';
import { McpSlashCommandKind } from '@/lib/slash-command-kind/mcpSlashCommandKind';

// Every SlashCommandKind, in order, and the one a SlashCommand's kind names.
export class SlashCommandKinds {
  // What text that names none of them is taken as: a skill, as claude lists most commands.
  private static readonly FALLBACK = new SkillSlashCommandKind();

  // Every value, in order.
  static readonly ALL: SlashCommandKind[] = [new BuiltinSlashCommandKind(), SlashCommandKinds.FALLBACK, new PluginSlashCommandKind(), new McpSlashCommandKind()];

  // The value whose text is text, or FALLBACK for text that names none.
  static of(text: string): SlashCommandKind {
    return SlashCommandKinds.ALL.find((each) => each.text === text) ?? SlashCommandKinds.FALLBACK;
  }
}
