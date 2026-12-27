import { ReplyMarkdown } from '@/components/reply-markdown/ReplyMarkdown';
import type { InstructionSection } from '@/components/skills-page/lib/InstructionSection';

// A skill's instructions drawn from their Markdown, as Claude's replies are
// (ReplyMarkdown), a section at a time (sections), each marked with its id
// (data-section) for the outline to scroll to. A relative link, such as to one of the
// skill's supporting files, opens from its folder (folder), when it's on the local
// machine.
//
// Its look is a reply's, with 16px between sections, as between a reply's paragraphs.
interface SkillInstructionsProps {
  sections: InstructionSection[];
  folder: string | undefined;
}

export function SkillInstructions({ sections, folder }: SkillInstructionsProps) {
  return (
    <div className="flex min-w-0 flex-col">
      {sections.map((section) => (
        <section key={section.id} data-section={section.id} className="not-first:mt-4">
          <ReplyMarkdown text={section.title ? `${'#'.repeat(section.level)} ${section.title}\n\n${section.text}` : section.text} cwd={folder} />
        </section>
      ))}
    </div>
  );
}
