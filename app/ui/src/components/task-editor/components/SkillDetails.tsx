import type { SlashCommand } from '@/lib/bridge';

// What each kind of skill is, as its row in the skill menu says it (see SlashCommandRow).
const KINDS = { builtin: 'Built-in', skill: 'Skill', plugin: 'Plugin', mcp: 'MCP' };

// What a skill is, on a card, the same wherever a task's page opens one: under the skill's
// name in the description (SkillCard), and under its pill in the project's skills
// (SkillPill): its /name with what it takes after it in light grey, what it is, and under
// them its description, where it has one. The name in 13px near-black, what it is in 12px
// light grey, and the description in 12px grey, wrapping.
interface SkillDetailsProps {
  skill: SlashCommand;
}

export function SkillDetails({ skill }: SkillDetailsProps) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <p className="text-control wrap-anywhere text-foreground">
        /{skill.name}
        {skill.argumentHint && <span className="text-passive"> {skill.argumentHint}</span>}
        <span className="text-small text-passive"> · {KINDS[skill.kind]}</span>
      </p>
      {skill.description && <p className="text-small-relaxed wrap-anywhere text-muted-foreground">{skill.description}</p>}
    </div>
  );
}
