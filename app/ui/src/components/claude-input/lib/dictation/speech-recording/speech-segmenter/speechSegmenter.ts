// Splits what you say into segments the speech model can take, as it hears 30 seconds at
// a time: once there are 28 seconds, it splits them in their second half, in the middle
// of the quietest moment, so no word is cut in two, and what comes after goes in the next
// segment.
export class SpeechSegmenter {
  // How long a segment may get, and how long a moment is that it looks for, in chunks of
  // audio of 60 ms, as they come from the microphone.
  private static readonly LONGEST = 466;
  private static readonly MOMENT = 6;

  // The chunks that aren't in a segment yet, and how loud each is.
  private chunks: { samples: Float32Array; loudness: number }[] = [];

  // Takes the next chunk, and gives the segment that's ready to go, if there is one.
  add(samples: Float32Array, loudness: number): Float32Array | undefined {
    this.chunks.push({ samples, loudness });
    return this.chunks.length < SpeechSegmenter.LONGEST ? undefined : this.take(this.quietestPlace());
  }

  // Gives what's left, as the last segment, which is empty when nothing is.
  rest() {
    return this.take(this.chunks.length);
  }

  // The middle of the quietest moment in the second half, the last one of several.
  private quietestPlace() {
    const { MOMENT } = SpeechSegmenter;
    const moments = Array.from({ length: Math.ceil(this.chunks.length / 2) - MOMENT }, (_, index) => this.chunks.length - MOMENT - index);
    const loudness = (start: number) => this.chunks.slice(start, start + MOMENT).reduce((sum, chunk) => sum + chunk.loudness, 0);
    const quietest = moments.reduce((best, start) => (loudness(start) < loudness(best) ? start : best));
    return quietest + MOMENT / 2;
  }

  // Takes the first count chunks, which are all as long, as one list of samples.
  private take(count: number) {
    const taken = this.chunks.slice(0, count).map((chunk) => chunk.samples);
    this.chunks = this.chunks.slice(count);
    const segment = new Float32Array(taken.reduce((total, samples) => total + samples.length, 0));
    for (const [index, samples] of taken.entries()) segment.set(samples, index * samples.length);
    return segment;
  }
}
