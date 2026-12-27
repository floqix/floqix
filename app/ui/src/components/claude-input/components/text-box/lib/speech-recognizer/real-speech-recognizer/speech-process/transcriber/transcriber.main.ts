// Runs in the speech process (see speechProgram.main.ts).
import fs from 'node:fs';
import path from 'node:path';
import { InferenceSession, Tensor } from 'onnxruntime-web';
import { CachingDecoder } from './cachingDecoder.main.ts';
import type { GenerationConfig } from './interfaces/GenerationConfig.main.ts';
import type { TokenIds } from './interfaces/TokenIds.main.ts';
import { Spectrogram } from './spectrogram.main.ts';
import { Vocabulary } from './vocabulary.main.ts';

// Transcribes speech with the speech model (see SpeechModel), OpenAI's Whisper, which
// ONNX Runtime runs on the CPU, on up to four threads. It runs as WebAssembly, so it's
// the same on every system, with nothing built for one.
//
// The model has two parts: the encoder listens to 30 seconds of audio, and the decoder
// writes what was said in them, a token at a time (see Vocabulary), each time the
// likeliest after those before it. In silence and noise, it would write words nobody
// said, but it also says how likely it is that there's no speech, so nothing is written
// then.
export class Transcriber {
  // From how likely it is that there's no speech nothing is written. In a test on
  // 2026-12-23, the model gave 0.62 or more to silence, hiss, hum and typing, and 0.16 or
  // less to speech, down to a single word, or one after 22 seconds of silence.
  private static readonly NO_SPEECH_THRESHOLD = 0.5;

  // How many tokens it writes at most, as Whisper's own code has it: speech never takes that
  // many, but the model can end up repeating itself.
  private static readonly MAX_TOKENS = 224;

  private readonly encoder: InferenceSession;
  private readonly decoder: InferenceSession;
  private readonly vocabulary: Vocabulary;
  private readonly config: GenerationConfig;

  private constructor(encoder: InferenceSession, decoder: InferenceSession, vocabulary: Vocabulary, config: GenerationConfig) {
    this.encoder = encoder;
    this.decoder = decoder;
    this.vocabulary = vocabulary;
    this.config = config;
  }

  // Loads the model from its folder, by the names SpeechModel gives its files, each checked
  // as it was downloaded, so the two that are JSON hold what they should.
  static async load(folder: string) {
    const read = (name: string) => fs.promises.readFile(path.join(folder, name));
    // Their checksums say these two are the files the model's authors wrote, in these shapes.
    const tokenIds = JSON.parse((await read('vocabulary.json')).toString()) as TokenIds;
    const config = JSON.parse((await read('generation.json')).toString()) as GenerationConfig;
    const encoder = await InferenceSession.create(await read('encoder.onnx'));
    const decoder = await InferenceSession.create(await read('decoder.onnx'));
    return new Transcriber(encoder, decoder, new Vocabulary(tokenIds), config);
  }

  // What's said in samples, at 16,000 a second, from -1 to 1, or '' when nothing is. Only the
  // first 30 seconds count.
  async transcribe(samples: Float32Array) {
    const spectrogram = new Tensor('float32', Spectrogram.of(samples), [1, Spectrogram.BANDS, Spectrogram.FRAMES]);
    const { last_hidden_state: audioFeatures } = await this.encoder.run({ input_features: spectrogram });
    return this.write(new CachingDecoder(this.decoder, audioFeatures));
  }

  private async write(decoder: CachingDecoder) {
    const { decoder_start_token_id: start, no_timestamps_token_id: noTimestamps, eos_token_id: end } = this.config;
    const [atStart, afterStart] = await decoder.read([start, noTimestamps]);
    // The no-speech token's ID comes just before the no-timestamps token's.
    if (Transcriber.probability(atStart, noTimestamps - 1) > Transcriber.NO_SPEECH_THRESHOLD) return '';
    const written: number[] = [];
    let next = this.likeliest(afterStart, this.config.begin_suppress_tokens);
    while (next !== end && written.length < Transcriber.MAX_TOKENS) {
      written.push(next);
      const [afterNext] = await decoder.read([next]);
      next = this.likeliest(afterNext);
    }
    return this.vocabulary.text(written).trim();
  }

  // The token with the highest of logits, leaving out those never written, and suppressed
  // ones.
  private likeliest(logits: Float32Array, suppressed: number[] = []) {
    for (const token of [...this.config.suppress_tokens, ...suppressed]) logits[token] = -Infinity;
    return logits.reduce((best, logit, token) => (logit > logits[best] ? token : best), 0);
  }

  // The probability of token, from 0 to 1, by logits (softmax).
  private static probability(logits: Float32Array, token: number) {
    return 1 / logits.reduce((sum, logit) => sum + Math.exp(logit - logits[token]), 0);
  }
}
