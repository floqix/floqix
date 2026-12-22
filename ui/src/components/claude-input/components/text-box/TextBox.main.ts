// Runs in the main process (see the top of main.ts): what the text box beside it
// (TextBox.tsx) asks for through window.files (see preload.ts) that the page can't do
// itself: saving a picture pasted into it to disk.
import path from 'node:path';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { Attachments } from '../../lib/attachments/attachments.main.ts';

// Saves a picture pasted into the text box, from its type and its bytes (see
// Attachments.savePastedImage), and resolves with { path, name }, where it was saved and
// its file's name, or { error }.
Bridge.handle('files:save-pasted', async (_event, type, bytes) => {
  try {
    const saved = await Attachments.savePastedImage(type, bytes);
    return { path: saved, name: path.basename(saved) };
  } catch (error) {
    return { error: (error as Error).message };
  }
});
