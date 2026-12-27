import { ReplyMarkdown } from '@/components/claude-input/components/message-list/components/reply-markdown/ReplyMarkdown';
import type { Skill } from '@/lib/bridge';
import { SampleSkills } from '../lib/sampleSkills';

// A skill's instructions drawn from their Markdown, as Claude's replies are
// (ReplyMarkdown), each heading's section marked with its id, for an outline to scroll
// to (see SectionScroll).
interface SkillInstructionsProps {
  skill: Skill;
}

export function SkillInstructions({ skill }: SkillInstructionsProps) {
  const sections = SampleSkills.source(skill).sections();
  return (
    <div className="flex min-w-0 flex-col">
      {sections.map((section) => (
        <section key={section.id} data-section={section.id} className="not-first:mt-4">
          <ReplyMarkdown text={section.title ? `${'#'.repeat(section.level)} ${section.title}\n\n${section.text}` : section.text} cwd={undefined} />
        </section>
      ))}
    </div>
  );
}
