// Runs in the main process (see the top of main.ts): the curly quotes of a text that Claude edits.
// Claude often writes straight ones for them, and claude finds the text all the same, and puts
// curly ones in what it writes there.
export class CurlyQuotes {
  // The piece of text that says old, but for how its quotes are drawn, or undefined when none does.
  static find(text: string, old: string) {
    const at = CurlyQuotes.straightened(text).indexOf(CurlyQuotes.straightened(old));
    return at === -1 ? undefined : text.slice(at, at + old.length);
  }

  // text with its straight quotes curled, where found, what it takes the place of, has curly ones
  // of the same kind, double or single. One after a space or an opening bracket, or at the start,
  // opens, and any other closes, an apostrophe among them.
  static asIn(found: string, text: string) {
    return text.replace(/["']/g, (quote, at: number) => {
      const [opening, closing] = quote === '"' ? '“”' : '‘’';
      if (!found.includes(opening) && !found.includes(closing)) return quote;
      return at === 0 || /[\s([{—–]/.test(text[at - 1]) ? opening : closing;
    });
  }

  // text with each curly quote as a straight one, which leaves every character where it is.
  private static straightened(text: string) {
    return text.replace(/[‘’]/g, "'").replace(/[“”]/g, '"');
  }
}
