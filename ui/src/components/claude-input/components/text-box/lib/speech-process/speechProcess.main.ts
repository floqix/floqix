// Runs in the main process (see TextBox.main.ts, which answers the page for it):
// transcribes what you say, in a process of its own, so neither the page nor the main
// process waits for it. The process starts as the microphone goes on, to load the speech
// model while you speak, and ends once nobody has spoken for a while, which gives back
// the memory the model takes, close to 1 GB while it works.
import path from 'node:path';
import { utilityProcess } from 'electron';
import type { Transcription } from '../../../../../../lib/bridge.ts';
import { MockSpeech } from '../mockSpeech.main.ts';
import { SpeechModel } from '../speech-model/speechModel.main.ts';

export class SpeechProcess {
  // What the process runs.
  private static readonly PROGRAM = path.join(import.meta.dirname, 'speechProgram.main.ts');

  // How long it stays after it was last asked for anything.
  private static readonly IDLE_MS = 5 * 60 * 1000;

  // The one that's running, or null for none.
  private static running: SpeechProcess | null = null;

  private readonly child = utilityProcess.fork(SpeechProcess.PROGRAM, [SpeechModel.folder()], { serviceName: 'Speech to text' });
  // Those waiting for a transcription, the earliest first, which is the order it makes
  // them in.
  private waiting: PromiseWithResolvers<Transcription>[] = [];
  private idle: NodeJS.Timeout | undefined;

  private constructor() {
    this.child.on('message', (answer: Transcription) => this.waiting.shift()?.resolve(answer));
    this.child.once('exit', this.fail);
    void this.checkModel();
  }

  // Has it load the speech model, unless it has already.
  static prepare() {
    if (!MockSpeech.ON) SpeechProcess.current();
  }

  // What's said in samples, at 16,000 a second and 30 seconds at most, or '' when nothing is.
  static transcribe(samples: Float32Array): Promise<Transcription> | Transcription {
    return MockSpeech.ON ? MockSpeech.transcribe(samples) : SpeechProcess.current().send(samples);
  }

  // The one that's running, or a new one, which now stays for another while.
  private static current() {
    SpeechProcess.running ??= new SpeechProcess();
    SpeechProcess.running.stay();
    return SpeechProcess.running;
  }

  private send(samples: Float32Array) {
    const answer = Promise.withResolvers<Transcription>();
    this.waiting.push(answer);
    this.child.postMessage(samples);
    return answer.promise;
  }

  private stay() {
    clearTimeout(this.idle);
    this.idle = setTimeout(this.stop, SpeechProcess.IDLE_MS);
  }

  // Ends the process, for fail to see to, when the model it's loading isn't intact: a
  // corrupted one can load all the same, and transcribe words nobody said.
  private async checkModel() {
    if (!(await SpeechModel.isIntact())) this.child.kill();
  }

  // Stops it, which takes a moment.
  private readonly stop = () => {
    this.child.off('exit', this.fail);
    this.child.kill();
    this.retire();
    this.refuse();
  };

  // It ended by itself, as it does when it can't load the model, or checkModel ended it.
  // If the model's corrupted, it's removed before anyone hears that there's no
  // transcription, so that they're offered another.
  private readonly fail = async () => {
    this.retire();
    await SpeechModel.removeCorrupted().catch((error: unknown) => console.error("Couldn't check the speech model:", error));
    this.refuse();
  };

  // Has whoever asks from now on get another process.
  private retire() {
    clearTimeout(this.idle);
    if (SpeechProcess.running === this) SpeechProcess.running = null;
  }

  // Tells those still waiting that there's no transcription for them.
  private refuse() {
    for (const answer of this.waiting) answer.resolve({ error: 'The speech process exited.' });
    this.waiting = [];
  }
}
