// Runs in the main process (see TextBox.main.ts): a stand-in for the speech model, for a
// copy of the app started with --mock-speech=<words>, as the e2e tests and Claude's checks
// start it. It hears those words in any sound, and nothing in silence, so what comes from
// the microphone still counts, and there's no model to download.
import { app } from 'electron';
import type { Transcription } from '../../../../../lib/bridge.ts';

export class MockSpeech {
  // Whether this copy has the stand-in.
  static readonly ON = app.commandLine.hasSwitch('mock-speech');

  private static readonly WORDS = app.commandLine.getSwitchValue('mock-speech');

  // How far from 0 a sample must be, of 1 at most, to count as sound.
  private static readonly SOUND = 0.01;

  static transcribe(samples: Float32Array): Transcription {
    return { text: samples.some((sample) => Math.abs(sample) > MockSpeech.SOUND) ? MockSpeech.WORDS : '' };
  }
}
