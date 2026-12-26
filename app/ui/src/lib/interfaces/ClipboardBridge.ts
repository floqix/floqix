// The system clipboard (see CopyButton.main.ts).
export interface ClipboardBridge {
  // Puts text on the clipboard. Rejects if it couldn't.
  writeText(text: string): Promise<void>;
}
