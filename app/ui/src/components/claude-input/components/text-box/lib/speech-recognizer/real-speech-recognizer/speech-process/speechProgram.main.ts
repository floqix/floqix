// The program that transcribes speech, which SpeechProcess runs in a process of its own,
// with the speech model's folder: it loads the model, then answers each piece of speech
// it's sent with its transcription, one at a time, in the order they came. Those sent
// while it loads wait for it, and if it can't load, the process ends.
import type { Transcription } from '../../../../../../../../lib/bridge.ts';
import { Transcriber } from './transcriber/transcriber.main.ts';

const transcriber = await Transcriber.load(process.argv[2]);

// Settles once every piece sent so far is answered.
let answered: Promise<void> = Promise.resolve();

process.parentPort.on('message', ({ data }: { data: Float32Array }) => {
  answered = answered.then(async () => process.parentPort.postMessage(await transcribe(data)));
});

async function transcribe(samples: Float32Array): Promise<Transcription> {
  try {
    return { text: await transcriber.transcribe(samples) };
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) };
  }
}
