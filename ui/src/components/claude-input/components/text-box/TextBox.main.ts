// Runs in the main process (see the top of main.ts): what the text box beside it
// (TextBox.tsx) asks for that the page can't do itself: saving an image pasted into it to
// disk, through window.files (see preload.ts), and transcribing what you dictate, through
// window.speech.
import path from 'node:path';
import { app } from 'electron';
import { Bridge } from '../../../../lib/bridge/bridge.main.ts';
import { Attachments } from '../../lib/attachments/attachments.main.ts';
import { MockSpeechRecognizer } from './lib/speech-recognizer/mockSpeechRecognizer.main.ts';
import { RealSpeechRecognizer } from './lib/speech-recognizer/real-speech-recognizer/realSpeechRecognizer.main.ts';
import type { SpeechRecognizer } from './lib/speech-recognizer/speechRecognizer.main.ts';

// What transcribes what you dictate, or a mock of it, in a copy of the app started with
// --mock-speech=<words>.
const speechRecognizer: SpeechRecognizer = app.commandLine.hasSwitch('mock-speech')
  ? new MockSpeechRecognizer(app.commandLine.getSwitchValue('mock-speech'))
  : new RealSpeechRecognizer();

// Saves an image pasted into the text box, from its type and its bytes (see
// Attachments.savePastedImage), and resolves with { path, name }, where it was saved and
// its file's name, or { error }.
Bridge.handle('files:save-pasted', async (_event, type, bytes) => {
  try {
    const saved = await Attachments.savePastedImage(type, bytes);
    return { path: saved, name: path.basename(saved) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
});

// The speech model, which the page downloads once you ask for it, and is told of as it comes
// (see SpeechModel).
Bridge.handle('speech:model-status', () => speechRecognizer.modelStatus());
Bridge.handle('speech:download-model', () => speechRecognizer.downloadModel());
Bridge.handle('speech:cancel-download', () => speechRecognizer.cancelDownload());

// What you say, transcribed (see SpeechRecognizer).
Bridge.handle('speech:prepare', () => speechRecognizer.prepare());
Bridge.handle('speech:transcribe', (_event, samples) => speechRecognizer.transcribe(samples));
