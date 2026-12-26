// Runs in the speech process (see speechProgram.main.ts), without Electron, so its test can
// load it.

// The log-mel spectrogram that the speech model hears sound as (see Transcriber): how
// loud it is in each of 80 bands, from low to high, a hundred times a second, over 30
// seconds, with silence after sound that's shorter. It's worked out as it was for the
// speech Whisper learned from, which its results depend on: a Fourier transform of each
// 25 ms, its power gathered in bands evenly spaced as the ear hears pitch (the mel
// scale), and its logarithm, down to 80 dB below the loudest.
export class Spectrogram {
  static readonly BANDS = 80;
  static readonly FRAMES = 3000;

  // How many samples there are in a second, in the 25 ms each frame hears, and from the
  // start of one frame to the next.
  private static readonly RATE = 16000;
  private static readonly WINDOW = 400;
  private static readonly HOP = 160;

  // The quietest power it tells apart, as a logarithm, and how far below the loudest it goes.
  private static readonly SILENCE = -10;
  private static readonly DEPTH = 8;

  // One turn's cosines and sines, in as many steps as a window has samples, and how much each
  // of the window's samples counts: less towards its ends, so they don't sound like clicks.
  private static readonly TURN = Array.from({ length: Spectrogram.WINDOW }, (_, step) => (2 * Math.PI * step) / Spectrogram.WINDOW);
  private static readonly COS = Float64Array.from(Spectrogram.TURN, Math.cos);
  private static readonly SIN = Float64Array.from(Spectrogram.TURN, Math.sin);
  private static readonly WEIGHTS = Spectrogram.COS.map((cos) => (1 - cos) / 2);

  // Each band's frequencies of the transform, and how much each counts in it.
  private static readonly FILTERS = Spectrogram.filters();

  // The spectrogram of samples, at 16,000 a second, from -1 to 1: every frame of the lowest
  // band, then of the next.
  static of(samples: Float32Array) {
    const { BANDS, FRAMES, HOP, WINDOW, SILENCE, DEPTH, FILTERS } = Spectrogram;
    const loudness = new Float32Array(BANDS * FRAMES).fill(SILENCE);
    const sounding = Math.min(FRAMES, Math.ceil((samples.length + WINDOW / 2) / HOP));
    for (const frame of Array(sounding).keys()) {
      const power = Spectrogram.power(samples, frame * HOP);
      for (const [band, filter] of FILTERS.entries()) {
        const total = filter.reduce((sum, { frequency, weight }) => sum + power[frequency] * weight, 0);
        loudness[band * FRAMES + frame] = Math.max(SILENCE, Math.log10(total));
      }
    }
    const floor = loudness.reduce((loudest, value) => Math.max(loudest, value), SILENCE) - DEPTH;
    return loudness.map((value) => (Math.max(value, floor) + 4) / 4);
  }

  // The power of each frequency in the window around the sample at middle, every 40 Hz from 0
  // to 8,000. Before the first sample, it hears the first ones mirrored.
  private static power(samples: Float32Array, middle: number) {
    const start = middle - Spectrogram.WINDOW / 2;
    const heard = Spectrogram.WEIGHTS.map((weight, index) => weight * (samples[Math.abs(start + index)] ?? 0));
    const transform = Spectrogram.transform(heard);
    return Float64Array.from({ length: Spectrogram.WINDOW / 2 + 1 }, (_, frequency) => transform[2 * frequency] ** 2 + transform[2 * frequency + 1] ** 2);
  }

  // The Fourier transform of every step-th of a window's values, from the one at start on, as
  // each frequency's real and imaginary parts in turn. An even number of values is worked out
  // from its two halves, those at even and at odd places, which takes far fewer steps, and an
  // odd number, 25 in the end, value by value.
  private static transform(values: Float64Array, start = 0, step = 1): Float64Array {
    const { WINDOW, COS, SIN } = Spectrogram;
    const count = WINDOW / step;
    const result = new Float64Array(2 * count);
    if (count % 2 === 1) {
      for (let frequency = 0; frequency < count; frequency++) {
        for (let index = 0; index < count; index++) {
          const turn = ((frequency * index) % count) * step;
          result[2 * frequency] += values[start + index * step] * COS[turn];
          result[2 * frequency + 1] -= values[start + index * step] * SIN[turn];
        }
      }
      return result;
    }
    const even = Spectrogram.transform(values, start, 2 * step);
    const odd = Spectrogram.transform(values, start + step, 2 * step);
    for (let at = 0; at < count; at += 2) {
      const [cos, sin] = [COS[(at / 2) * step], SIN[(at / 2) * step]];
      const real = odd[at] * cos + odd[at + 1] * sin;
      const imaginary = odd[at + 1] * cos - odd[at] * sin;
      result[at] = even[at] + real;
      result[at + 1] = even[at + 1] + imaginary;
      result[at + count] = even[at] - real;
      result[at + count + 1] = even[at + 1] - imaginary;
    }
    return result;
  }

  // Each band is a triangle over the frequencies: it counts most in its middle, and nothing
  // from the middle of the band below on one side, and of the band above on the other. The
  // wider a band, the less each of its frequencies counts.
  private static filters() {
    const { BANDS, RATE, WINDOW } = Spectrogram;
    const top = Spectrogram.pitch(RATE / 2);
    const middles = Array.from({ length: BANDS + 2 }, (_, index) => Spectrogram.hertz((top * index) / (BANDS + 1)));
    return Array.from({ length: BANDS }, (_, band) => {
      const [below, middle, above] = middles.slice(band, band + 3);
      return Array.from({ length: WINDOW / 2 + 1 }, (_, frequency) => {
        const hertz = (frequency * RATE) / WINDOW;
        const height = Math.min((hertz - below) / (middle - below), (above - hertz) / (above - middle));
        return { frequency, weight: (2 * height) / (above - below) };
      }).filter(({ weight }) => weight > 0);
    });
  }

  // How high hertz sounds, on the mel scale as Malcolm Slaney drew it: evenly up to 1,000 Hz,
  // which is 15, and from there each step up by the same share. And back again.
  private static pitch(hertz: number) {
    return hertz < 1000 ? (hertz * 3) / 200 : 15 + (Math.log(hertz / 1000) * 27) / Math.log(6.4);
  }

  private static hertz(pitch: number) {
    return pitch < 15 ? (pitch * 200) / 3 : 1000 * 6.4 ** ((pitch - 15) / 27);
  }
}
