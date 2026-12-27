import type { SkillSection } from './SkillSection';

// A SKILL.md read for the demos: its frontmatter as the fields it gives, such as name,
// description and argument-hint, and the instructions after it, whole or in sections by
// heading, for an outline, a fold for each section, or a link to one.
export class SkillSource {
  private static readonly FRONTMATTER = /^---\n([\s\S]*?)\n---\n?/;
  private static readonly HEADING = /^(#{1,3}) (.+)$/;

  readonly text: string;

  constructor(text: string) {
    this.text = text;
  }

  // Each field of the frontmatter, by name, its value without quotes.
  fields() {
    const block = SkillSource.FRONTMATTER.exec(this.text)?.[1] ?? '';
    return block
      .split('\n')
      .map((line) => /^([\w-]+):\s*(.*)$/.exec(line))
      .filter((match) => match !== null)
      .map((match) => ({ name: match[1], value: match[2].replace(/^["']|["']$/g, '') }));
  }

  field(name: string) {
    return this.fields().find((field) => field.name === name)?.value;
  }

  // The instructions: everything after the frontmatter.
  instructions() {
    return this.text.replace(SkillSource.FRONTMATTER, '').trim();
  }

  lineCount() {
    return this.instructions().split('\n').length;
  }

  // The instructions cut at each heading of level 1 to 2, outside code blocks.
  sections(): SkillSection[] {
    const sections: SkillSection[] = [{ title: '', level: 0, id: 'intro', text: '' }];
    let inCode = false;
    for (const line of this.instructions().split('\n')) {
      if (line.startsWith('```')) inCode = !inCode;
      const heading = inCode ? null : SkillSource.HEADING.exec(line);
      if (heading && heading[1].length <= 2) {
        sections.push({ title: heading[2], level: heading[1].length, id: SkillSource.slug(heading[2]), text: '' });
        continue;
      }
      sections[sections.length - 1].text += `${line}\n`;
    }
    return sections.filter((section) => section.title || section.text.trim());
  }

  // The sections under the top heading, which is the skill's own title: what an
  // outline lists.
  outline() {
    return this.sections().filter((section) => section.level === 2);
  }

  private static slug(title: string) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }
}
