import type { ElectronClipboard } from './interfaces/ElectronClipboard.ts';

// A clipboard of the app's own, which keeps what the app copies, and gives it back when the app pastes,
// so that a test leaves the system's alone.
export class MemoryClipboard {
  private copied = '';

  // Has the app copy to it in place of the system's (clipboard).
  replace(clipboard: ElectronClipboard) {
    clipboard.writeText = this.writeText;
    clipboard.readText = this.readText;
    if (clipboard.writeText !== this.writeText) console.error("Couldn't mock the clipboard, so what the app copies goes on the system's.");
  }

  private readonly writeText = (text: string) => {
    this.copied = String(text);
  };

  private readonly readText = () => this.copied;
}
