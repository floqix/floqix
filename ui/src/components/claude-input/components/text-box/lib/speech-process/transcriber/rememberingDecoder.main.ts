// Runs in the speech process (see speechProgram.main.ts).
import { Tensor, type InferenceSession } from 'onnxruntime-web';

// The speech model's decoder as it writes one text (see Transcriber), which remembers the
// tokens it has read of it, so each step reads only the newest, and what it made of the
// speech, which the encoder heard.
export class RememberingDecoder {
  // The shape of an empty memory: one text, for each of the 8 heads of a layer, of no tokens
  // yet, with 64 values for each.
  private static readonly EMPTY = [1, 8, 0, 64];

  private readonly decoder: InferenceSession;
  private readonly heard: Tensor;
  // What it remembers, by the names the decoder takes it in under.
  private readonly memory: Record<string, Tensor> = {};
  private started = false;

  constructor(decoder: InferenceSession, heard: Tensor) {
    this.decoder = decoder;
    this.heard = heard;
    for (const name of decoder.inputNames.filter((input) => input.startsWith('past_key_values.'))) {
      this.memory[name] = new Tensor('float32', new Float32Array(0), RememberingDecoder.EMPTY);
    }
  }

  // Reads tokens, the next ones of the text, and resolves with a score for every token there
  // is, by how well it would follow each of them.
  async read(tokens: number[]): Promise<Float32Array[]> {
    const read = await this.decoder.run(
      {
        ...this.memory,
        encoder_hidden_states: this.heard,
        input_ids: new Tensor('int64', BigInt64Array.from(tokens, BigInt), [1, tokens.length]),
        use_cache_branch: new Tensor('bool', [this.started], [1]),
      },
      this.changing(),
    );
    this.remember(read);
    this.started = true;
    // The decoder's scores are 32-bit floats, one row for each token read.
    const scores = read.logits.data as Float32Array;
    const each = scores.length / tokens.length;
    return tokens.map((_, index) => scores.subarray(index * each, (index + 1) * each));
  }

  // The outputs to take from the decoder. What it made of the speech, by far the largest
  // part of its memory, comes only with the first step, and stays as it is from then on.
  private changing() {
    return this.started ? this.decoder.outputNames.filter((output) => !output.includes('.encoder.')) : this.decoder.outputNames;
  }

  private remember(read: InferenceSession.ReturnType) {
    for (const [name, value] of Object.entries(read)) {
      if (name.startsWith('present.')) this.memory[name.replace('present.', 'past_key_values.')] = value;
    }
  }
}
