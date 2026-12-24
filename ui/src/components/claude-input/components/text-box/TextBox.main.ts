// Runs in the main process (see the top of main.ts): what the text box beside it
// (TextBox.tsx) asks for that the page can't do itself: saving a picture pasted into it to
// disk, through window.files (see preload.ts), and turning what you say into text, through
// window.speech.
import path from 'node:path';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { Attachments } from '../../lib/attachments/attachments.main.ts';
import { SpeechModel } from './lib/speech-model/speechModel.main.ts';
import { SpeechProcess } from './lib/speech-process/speechProcess.main.ts';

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

// The speech model, which the page downloads once you ask for it, and is told of as it comes
// (see SpeechModel).
Bridge.handle('speech:model-status', () => SpeechModel.status());
Bridge.handle('speech:download-model', () => SpeechModel.download());
Bridge.handle('speech:cancel-download', () => SpeechModel.cancelDownload());

// What you say, turned into text (see SpeechProcess).
Bridge.handle('speech:prepare', () => SpeechProcess.prepare());
Bridge.handle('speech:transcribe', (_event, samples) => SpeechProcess.transcribe(samples));
