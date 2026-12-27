import type { InstructionSection } from './InstructionSection.ts';

// A skill's instructions, the Markdown of its SKILL.md after the frontmatter, cut into
// sections at each heading of level 1 or 2 outside a code block: for the skill's page to
// draw each under a mark it can scroll to, and for an outline of its ## headings, which
// the skill's details and its page list.
export class InstructionSections {
  private static readonly HEADING = /^(#{1,2}) (.+)$/;
  private static readonly FENCE = /^\s*(```|~~~)/;

  static of(instructions: string): InstructionSection[] {
    const sections: InstructionSection[] = [{ title: '', level: 0, id: 'start', text: '' }];
    let inCode = false;
    for (const line of instructions.split('\n')) {
      if (InstructionSections.FENCE.test(line)) inCode = !inCode;
      const heading = inCode ? null : InstructionSections.HEADING.exec(line);
      if (heading) sections.push({ title: heading[2].trim(), level: heading[1].length, id: `section-${sections.length}`, text: '' });
      else sections[sections.length - 1].text += `${line}\n`;
    }
    return sections.filter((section) => section.title || section.text.trim());
  }

  // The sections under ## headings, in order: what an outline lists.
  static outline(instructions: string) {
    return InstructionSections.of(instructions).filter((section) => section.level === 2);
  }

  static lineCount(instructions: string) {
    return instructions.trim() ? instructions.trim().split('\n').length : 0;
  }
}
