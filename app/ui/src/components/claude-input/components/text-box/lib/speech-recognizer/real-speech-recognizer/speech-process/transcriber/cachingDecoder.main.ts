// Runs in the speech process (see speechProgram.main.ts).
import { Tensor, type InferenceSession } from 'onnxruntime-web';

// The speech model's decoder as it writes one text (see Transcriber), with its key-value
// cache: what it worked out for the tokens of the text it has read, so each step reads
// only the newest, and for the speech, from the audio features the encoder made of it.
export class CachingDecoder {
  // The shape of an empty cache: one text, for each of the 8 heads of a layer, of no
  // tokens yet, with 64 values for each.
  private static readonly EMPTY = [1, 8, 0, 64];

  private readonly decoder: InferenceSession;
  private readonly audioFeatures: Tensor;
  // The cache, by the names the decoder takes it in under.
  private readonly cache = new Map<string, Tensor>();
  private started = false;

  constructor(decoder: InferenceSession, audioFeatures: Tensor) {
    this.decoder = decoder;
    this.audioFeatures = audioFeatures;
    for (const name of decoder.inputNames.filter((input) => input.startsWith('past_key_values.'))) {
      this.cache.set(name, new Tensor('float32', new Float32Array(0), CachingDecoder.EMPTY));
    }
  }

  // Reads tokens, the next ones of the text, by their IDs, and resolves with each one's
  // logits: a score for every token there is, by how well it would come next.
  async read(tokens: number[]): Promise<Float32Array[]> {
    const outputs = await this.decoder.run(
      {
        ...Object.fromEntries(this.cache),
        encoder_hidden_states: this.audioFeatures,
        input_ids: new Tensor('int64', BigInt64Array.from(tokens, BigInt), [1, tokens.length]),
        use_cache_branch: new Tensor('bool', [this.started], [1]),
      },
      this.outputNames(),
    );
    this.updateCache(outputs);
    this.started = true;
    // The logits are 32-bit floats, one row for each token read.
    const logits = outputs.logits.data as Float32Array;
    const each = logits.length / tokens.length;
    return tokens.map((_, index) => logits.subarray(index * each, (index + 1) * each));
  }

  // The outputs to take from the decoder. What it worked out for the speech, by far the
  // largest part of the cache, comes only with the first step, and stays as it is from
  // then on.
  private outputNames() {
    return this.started ? this.decoder.outputNames.filter((output) => !output.includes('.encoder.')) : this.decoder.outputNames;
  }

  private updateCache(outputs: InferenceSession.ReturnType) {
    for (const [name, value] of Object.entries(outputs)) {
      if (name.startsWith('present.')) this.cache.set(name.replace('present.', 'past_key_values.'), value);
    }
  }
}
