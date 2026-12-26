// The program that takes in what the microphone hears, which Microphone runs in the
// browser's audio thread, so that no sound is lost while the page is busy. It sends the
// page the sound as it comes, 60 ms at a time.

// What a program in the audio thread is given, which TypeScript's own types leave out.
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
}
declare function registerProcessor(name: string, processor: new () => AudioWorkletProcessor): void;

class SampleSender extends AudioWorkletProcessor {
  // The samples that haven't been sent yet, and how many there are: 960 of them, at the
  // 16,000 a second Microphone asks for, are 60 ms.
  private readonly samples = new Float32Array(960);
  private waiting = 0;

  // Takes the next few milliseconds of sound, one list of samples for each channel, of which
  // Microphone asks for one. There are none while the microphone hands over nothing.
  process([[heard = new Float32Array(0)]]: Float32Array[][]) {
    for (const sample of heard) {
      this.samples[this.waiting] = sample;
      this.waiting += 1;
      if (this.waiting === this.samples.length) this.send();
    }
    return true;
  }

  // Sends a copy, as every message is, so the samples can be written over.
  private send() {
    this.port.postMessage(this.samples);
    this.waiting = 0;
  }
}

registerProcessor('sample-sender', SampleSender);
