// What a skill's SKILL.md says: the YAML at its top, read for the skill's name and
// description, and its instructions. It runs in the main process, and in the tests, as it
// needs no Electron.
import { ListReader } from '../listReader.ts';

export class SkillFile {
  // What a SKILL.md says (text): the name and description in its frontmatter, the YAML
  // between the --- lines at its top, and its instructions, the rest of it. Only those two
  // keys are read, each as a plain, quoted or block (| or >) value, which is all a skill's
  // name and description need. A file with no frontmatter is all instructions.
  static parse(text: string): { name?: string; description?: string; instructions: string } {
    const lines = text.replace(/^﻿/, '').split(/\r?\n/);
    const end = lines.findIndex((line, index) => index > 0 && line.trimEnd() === '---');
    if (lines[0]?.trimEnd() !== '---' || end < 0) return { instructions: lines.join('\n').trim() };
    const fields = SkillFile.frontmatterFields(lines.slice(1, end));
    return {
      name: fields.get('name'),
      description: fields.get('description'),
      instructions: lines
        .slice(end + 1)
        .join('\n')
        .trim(),
    };
  }

  // The top-level keys of frontmatter (lines) and their values, each value with the
  // indented lines under its key.
  private static frontmatterFields(lines: string[]) {
    const fields = new Map<string, string>();
    const reader = new ListReader(lines);
    while (reader.hasNext()) {
      const match = /^([A-Za-z_][\w-]*)[ \t]*:(?:[ \t]+(.*?))?[ \t]*$/.exec(reader.next());
      if (!match) continue;
      const rest = reader.nextWhile((line) => line.trim() === '' || /^[ \t]/.test(line));
      fields.set(match[1], SkillFile.valueOf(match[2] ?? '', rest));
    }
    return fields;
  }

  // A key's value, from what follows its colon (first) and the lines under it (rest): a
  // block, which keeps its lines (|) or joins them into one (>); a quoted string, with its
  // quotes and escapes undone; or plain text, its lines joined into one.
  private static valueOf(first: string, rest: string[]) {
    const block = /^([|>])[+-]?\d*[ \t]*(?:#.*)?$/.exec(first);
    if (block) {
      const lines = SkillFile.dedented(rest);
      return (block[1] === '|' ? lines.join('\n') : SkillFile.folded(lines)).trim();
    }
    const joined = [first, ...rest.map((line) => line.trim())].filter(Boolean).join(' ');
    if (joined.startsWith('"')) return SkillFile.unquoteDouble(joined);
    if (joined.startsWith("'")) return SkillFile.unquoteSingle(joined);
    return joined;
  }

  // The lines with the indent they all share taken off.
  private static dedented(lines: string[]) {
    const indents = lines.filter((line) => line.trim()).map((line) => line.length - line.trimStart().length);
    const cut = indents.length > 0 ? Math.min(...indents) : 0;
    return lines.map((line) => line.slice(cut));
  }

  // A folded block's lines as one line each paragraph, paragraphs parted by a blank line.
  private static folded(lines: string[]) {
    let text = '';
    for (const line of lines) {
      if (line.trim() === '') text += '\n';
      else text += (text && !text.endsWith('\n') ? ' ' : '') + line.trim();
    }
    return text;
  }

  // A double-quoted string's text, up to its closing quote, with its escapes undone.
  private static unquoteDouble(text: string) {
    const chars = new ListReader(text, 1);
    let value = '';
    while (chars.hasNext()) {
      const char = chars.next();
      if (char === '"') break;
      if (char === '\\' && chars.hasNext()) {
        const escaped = chars.next();
        value += escaped === 'n' ? '\n' : escaped === 't' ? '\t' : escaped;
      } else {
        value += char;
      }
    }
    return value;
  }

  // A single-quoted string's text, up to its closing quote, a doubled quote standing for
  // one.
  private static unquoteSingle(text: string) {
    const chars = new ListReader(text, 1);
    let value = '';
    while (chars.hasNext()) {
      const char = chars.next();
      if (char === "'") {
        if (chars.peek() !== "'") break;
        chars.next();
      }
      value += char;
    }
    return value;
  }
}
