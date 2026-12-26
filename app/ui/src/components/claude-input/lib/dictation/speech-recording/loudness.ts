// How loud a moment of sound is, for the waveform of your voice and for where to split a
// long recording (see SpeechSegmenter).
export class Loudness {
  // What counts as silence and as the loudest, in decibels below the loudest sound there
  // can be: a quiet room is 60 down or more, and speech mostly from 35 to 15.
  private static readonly SILENCE = -50;
  private static readonly LOUDEST = -10;

  // How loud samples are, from 0 for silence to 1, evenly as the ear hears it.
  static of(samples: Float32Array) {
    const power = samples.reduce((sum, sample) => sum + sample * sample, 0) / samples.length;
    const decibels = 10 * Math.log10(power);
    return Math.min(1, Math.max(0, (decibels - Loudness.SILENCE) / (Loudness.LOUDEST - Loudness.SILENCE)));
  }
}
