// An option's preview as Claude writes it, in Markdown: ASCII art, or a fenced block of
// code, which the question card shows as plain text in a box in mono, as Claude Code
// shows one in a terminal.
export class OptionPreview {
  // A preview that is one fenced block of code, and the code inside the fence.
  private static readonly FENCED = /^```[^\n]*\n([\s\S]*?)\n?```$/;

  // The text to show of preview: the code inside its fence when it's one fenced block, or
  // else all of it.
  static textOf(preview: string) {
    return OptionPreview.FENCED.exec(preview.trim())?.[1] ?? preview;
  }
}
