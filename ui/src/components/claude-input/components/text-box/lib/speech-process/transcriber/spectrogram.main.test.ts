// Tests for what the speech model hears sound as (spectrogram.main.ts). npm test runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Spectrogram } from './spectrogram.main.ts';

// Seconds of a tone at hertz.
function tone(hertz: number, seconds: number) {
  return Float32Array.from({ length: 16000 * seconds }, (_, index) => 0.5 * Math.sin((2 * Math.PI * hertz * index) / 16000));
}

// How loud each band is at a moment of spectrogram, in seconds from its start.
function bandsAt(spectrogram: Float32Array, second: number) {
  return Array.from({ length: Spectrogram.BANDS }, (_, band) => spectrogram[band * Spectrogram.FRAMES + 100 * second]);
}

// The middles of bands 4, 26 and 62 are at 186, 1,006 and 4,008 Hz: the 80 bands are evenly
// spaced on the mel scale from 0 to 8,000 Hz.
test('hears a tone loudest in the band closest to its pitch', () => {
  // Given
  const tones = [tone(200, 2), tone(1000, 2), tone(4000, 2)];

  // When
  const loudest = tones.map((sound) => {
    const bands = bandsAt(Spectrogram.of(sound), 1);
    return bands.indexOf(Math.max(...bands));
  });

  // Then
  assert.deepEqual(loudest, [4, 26, 62]);
});

// 80 dB are 8 in the logarithm of its power, which the model takes a quarter of.
test('hears silence after sound that is shorter than 30 seconds, 80 dB below the loudest', () => {
  // Given
  const sound = tone(1000, 2);

  // When
  const spectrogram = Spectrogram.of(sound);

  // Then
  const loudest = spectrogram.reduce((most, value) => Math.max(most, value));
  assert.deepEqual(new Set(bandsAt(spectrogram, 10).map((value) => value.toFixed(3))), new Set([(loudest - 2).toFixed(3)]));
});
