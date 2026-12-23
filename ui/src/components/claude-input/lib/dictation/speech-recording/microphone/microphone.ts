import sampleSenderUrl from './sampleSender.worklet?worker&url';

// The computer's microphone while it's on: the one the system uses by default. It hands
// what it hears to onSamples, 60 ms at a time, as samples from -1 to 1, and calls onLost if
// it goes away, as when it's unplugged.
export class Microphone {
  // How many samples a second it hears, which is what the speech model takes.
  private static readonly RATE = 16000;

  // It plays no sound, so nothing is opened to play it on: sinkId, which TypeScript's own
  // types leave out.
  private static readonly ONLY_LISTENS = { sampleRate: Microphone.RATE, sinkId: { type: 'none' } };

  private readonly context = new AudioContext(Microphone.ONLY_LISTENS);
  private stream: MediaStream | undefined;

  private constructor() {}

  // Turns it on, and resolves once it listens. Rejects with a DOMException that says why it
  // can't, as getUserMedia does, such as NotFoundError when there's none.
  static async open(onSamples: (samples: Float32Array) => void, onLost: () => void) {
    const microphone = new Microphone();
    try {
      await microphone.listen(onSamples, onLost);
    } catch (error) {
      microphone.close();
      throw error;
    }
    return microphone;
  }

  // Turns it off.
  close() {
    for (const track of this.stream?.getTracks() ?? []) track.stop();
    void this.context.close();
  }

  // The program for the audio thread loads as the microphone goes on, so that you don't wait
  // for one after the other. When the microphone can't go on, that's what is said, rather than
  // that the program, no longer needed, didn't load either.
  private async listen(onSamples: (samples: Float32Array) => void, onLost: () => void) {
    const loading = this.context.audioWorklet.addModule(sampleSenderUrl);
    loading.catch(() => {});
    this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    await loading;
    const sender = new AudioWorkletNode(this.context, 'sample-sender', { numberOfOutputs: 0, channelCount: 1, channelCountMode: 'explicit' });
    sender.port.onmessage = ({ data }: MessageEvent<Float32Array>) => onSamples(data);
    this.context.createMediaStreamSource(this.stream).connect(sender);
    // Only when it goes away by itself: turning it off here doesn't end it this way.
    for (const track of this.stream.getTracks()) track.onended = onLost;
  }
}
