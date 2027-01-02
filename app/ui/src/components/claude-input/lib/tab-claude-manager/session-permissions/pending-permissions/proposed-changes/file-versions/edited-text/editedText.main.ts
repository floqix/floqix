// Runs in the main process (see the top of main.ts): a text with Claude's edits made to it, as
// claude's Edit makes them.
import { CurlyQuotes } from './curlyQuotes.main.ts';
import type { JsonObject } from '../../../../../../../../../lib/interfaces/JsonObject.ts';

export class EditedText {
  // text with each of edits made to what the one before it left, or undefined when one can't be, as
  // the text doesn't hold what it replaces.
  static of(text: string, edits: unknown[]) {
    let edited = text;
    for (const edit of edits) {
      const next = EditedText.withEdit(edited, edit);
      if (next === undefined) return undefined;
      edited = next;
    }
    return edited;
  }

  // text with edit made: what it says to replace (old_string), with what comes in its place
  // (new_string), in the first place that has it, or in each (replace_all). With nothing to
  // replace, what it puts there is the whole text, which only an empty one takes.
  private static withEdit(text: string, edit: unknown) {
    // An object from claude's JSON, each of whose fields is checked before use.
    const { old_string: old, new_string: replacement, replace_all: everywhere } = (edit ?? {}) as JsonObject;
    if (typeof old !== 'string' || typeof replacement !== 'string') return undefined;
    if (old === '') return text === '' ? replacement : undefined;

    const found = text.includes(old) ? old : CurlyQuotes.find(text, old);
    if (found === undefined) return undefined;
    const taken = replacement === '' && EditedText.leavesEmptyLine(text, found) ? `${found}\n` : found;
    const put = found === old ? replacement : CurlyQuotes.asIn(found, replacement);
    return everywhere === true ? text.replaceAll(taken, () => put) : text.replace(taken, () => put);
  }

  // Whether taking found out of text leaves its line break behind, which claude takes with it.
  private static leavesEmptyLine(text: string, found: string) {
    return !found.endsWith('\n') && text.includes(`${found}\n`);
  }
}
