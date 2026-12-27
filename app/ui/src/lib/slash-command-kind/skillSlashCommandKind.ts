import { SlashCommandKind } from '@/lib/slash-command-kind/slashCommandKind';

// A slash command that is a skill.
export class SkillSlashCommandKind extends SlashCommandKind {
  readonly text = 'skill';
  readonly label = 'Skill';
}
