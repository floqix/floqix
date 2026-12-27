// A tool's input or answer that was too big to keep (see StepPayloads in
// tab-claude-manager/stepPayloads.main.ts), in words, for where the chat would show it.
export class CutPayloadNote {
  // What it was (what, such as "input") and how big (size, in bytes).
  static of(what: string, size: number) {
    const kb = size < 1024 ? `${size} B` : `${Math.round(size / 1024)} KB`;
    return `This ${what} (${kb}) was larger than the app keeps, so it wasn't kept.`;
  }
}
