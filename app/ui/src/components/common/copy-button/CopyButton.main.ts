// Runs in the main process (see the top of main.ts): the system clipboard for the copy
// button beside it (CopyButton.tsx), which asks through window.clipboard (see preload.ts).
import { clipboard } from 'electron';
import { Bridge } from '../../../lib/bridge/bridge.main.ts';

// Puts text on the system clipboard for the page, such as a reply copied as Markdown.
// Here rather than in the page, whose clipboard works only while the window has focus.
Bridge.handle('clipboard:write-text', (_event, text) => {
  clipboard.writeText(String(text));
});
