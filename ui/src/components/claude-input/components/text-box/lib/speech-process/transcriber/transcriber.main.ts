// Runs in the speech process (see speechProgram.main.ts).
import fs from 'node:fs';
import path from 'node:path';
import { InferenceSession, Tensor } from 'onnxruntime-web';
import type { GenerationRules } from './GenerationRules.main.ts';
import { RememberingDecoder } from './rememberingDecoder.main.ts';
import { Spectrogram } from './spectrogram.main.ts';
import { Vocabulary } from './vocabulary.main.ts';

// Turns speech into text with the speech model (see SpeechModel), OpenAI's Whisper, which
// ONNX Runtime runs on the processor, on up to four threads. It runs as WebAssembly, so it's
// the same on every system, with nothing built for one.
//
// The model has two parts: the encoder listens to 30 seconds of sound, and the decoder
// writes what was said in them, a token at a time (see Vocabulary), each time the likeliest
// after those before it. In silence and noise, it would write words nobody said, but it
// also says how likely it is that nobody spoke, so nothing is written then.
export class Transcriber {
  // From how likely it is that nobody spoke nothing is written. In a test on 2026-12-23, the
  // model gave 0.62 or more to silence, hiss, hum and typing, and 0.16 or less to speech,
  // down to a single word, or one after 22 seconds of silence.
  private static readonly NOBODY_SPOKE = 0.5;

  // How many tokens it writes at most, as Whisper's own code has it: speech never takes that
  // many, but the model can end up repeating itself.
  private static readonly LONGEST = 224;

  private readonly encoder: InferenceSession;
  private readonly decoder: InferenceSession;
  private readonly vocabulary: Vocabulary;
  private readonly rules: GenerationRules;

  private constructor(encoder: InferenceSession, decoder: InferenceSession, vocabulary: Vocabulary, rules: GenerationRules) {
    this.encoder = encoder;
    this.decoder = decoder;
    this.vocabulary = vocabulary;
    this.rules = rules;
  }

  // Loads the model from its folder, by the names SpeechModel gives its files, each checked
  // as it was downloaded, so the two that are JSON hold what they should.
  static async load(folder: string) {
    const read = (name: string) => fs.promises.readFile(path.join(folder, name));
    const tokens = JSON.parse((await read('vocabulary.json')).toString()) as Record<string, number>;
    const rules = JSON.parse((await read('generation.json')).toString()) as GenerationRules;
    const encoder = await InferenceSession.create(await read('encoder.onnx'));
    const decoder = await InferenceSession.create(await read('decoder.onnx'));
    return new Transcriber(encoder, decoder, new Vocabulary(tokens), rules);
  }

  // What's said in samples, at 16,000 a second, from -1 to 1, or '' when nothing is. Only the
  // first 30 seconds count.
  async transcribe(samples: Float32Array) {
    const sound = new Tensor('float32', Spectrogram.of(samples), [1, Spectrogram.BANDS, Spectrogram.FRAMES]);
    const { last_hidden_state: heard } = await this.encoder.run({ input_features: sound });
    return this.write(new RememberingDecoder(this.decoder, heard));
  }

  private async write(decoder: RememberingDecoder) {
    const { decoder_start_token_id: start, no_timestamps_token_id: noTimes, eos_token_id: end } = this.rules;
    const [atStart, afterStart] = await decoder.read([start, noTimes]);
    // The token for "nobody spoke" comes just before the one for "no times".
    if (Transcriber.chance(atStart, noTimes - 1) > Transcriber.NOBODY_SPOKE) return '';
    const written: number[] = [];
    let next = this.likeliest(afterStart, this.rules.begin_suppress_tokens);
    while (next !== end && written.length < Transcriber.LONGEST) {
      written.push(next);
      const [afterNext] = await decoder.read([next]);
      next = this.likeliest(afterNext);
    }
    return this.vocabulary.text(written).trim();
  }

  // The token with the best of scores, leaving out those never written, and unwanted ones.
  private likeliest(scores: Float32Array, unwanted: number[] = []) {
    for (const token of [...this.rules.suppress_tokens, ...unwanted]) scores[token] = -Infinity;
    return scores.reduce((best, score, token) => (score > scores[best] ? token : best), 0);
  }

  // How likely token is, from 0 to 1, by scores, which are logarithms (softmax).
  private static chance(scores: Float32Array, token: number) {
    return 1 / scores.reduce((sum, score) => sum + Math.exp(score - scores[token]), 0);
  }
}
