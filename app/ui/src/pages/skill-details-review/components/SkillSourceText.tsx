import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';

// A skill's SKILL.md as written, frontmatter and all, in monospace that wraps: the
// details' instructions box as it is now.
interface SkillSourceTextProps {
  skill: Skill;
}

export function SkillSourceText({ skill }: SkillSourceTextProps) {
  return (
    <pre className="rounded-lg border border-border bg-card px-3 py-2.5 font-mono text-small-relaxed break-words whitespace-pre-wrap text-foreground">
      {SampleSkills.source(skill).text.trim()}
    </pre>
  );
}
