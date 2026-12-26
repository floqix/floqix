// Copy, as the command's box asks for it (see CommandBox), in the review built into a file, where
// nothing would answer it (see MockBridges): it says Copied, as in the app, though nothing is
// copied, as the demo's command is made up. In a window of the app, whose bridges can't be
// changed, it copies as ever.
export class DemoClipboard {
  static {
    if (!Object.isFrozen(window.clipboard)) window.clipboard.writeText = () => Promise.resolve();
  }
}
