// Cuts what you say into stretches the speech model can take, as it hears 30 seconds at a
// time: once there are 28 seconds, it cuts them in their second half, in the middle of the
// quietest moment, so no word is cut in two, and what comes after goes in the next stretch.
export class StretchCutter {
  // How long a stretch may get, and how long a moment is that it looks for, in pieces of
  // sound of 60 ms, as they come from the microphone.
  private static readonly LONGEST = 466;
  private static readonly MOMENT = 6;

  // The pieces that aren't in a stretch yet, and how loud each is.
  private pieces: { samples: Float32Array; loudness: number }[] = [];

  // Takes the next piece, and gives the stretch that's ready to go, if there is one.
  add(samples: Float32Array, loudness: number): Float32Array | undefined {
    this.pieces.push({ samples, loudness });
    return this.pieces.length < StretchCutter.LONGEST ? undefined : this.take(this.quietestPlace());
  }

  // Gives what's left, as the last stretch, which is empty when nothing is.
  rest() {
    return this.take(this.pieces.length);
  }

  // The middle of the quietest moment in the second half, the last one of several.
  private quietestPlace() {
    const { MOMENT } = StretchCutter;
    const moments = Array.from({ length: Math.ceil(this.pieces.length / 2) - MOMENT }, (_, index) => this.pieces.length - MOMENT - index);
    const loudness = (start: number) => this.pieces.slice(start, start + MOMENT).reduce((sum, piece) => sum + piece.loudness, 0);
    const quietest = moments.reduce((best, start) => (loudness(start) < loudness(best) ? start : best));
    return quietest + MOMENT / 2;
  }

  // Takes the first count pieces, which are all as long, as one list of samples.
  private take(count: number) {
    const taken = this.pieces.slice(0, count).map((piece) => piece.samples);
    this.pieces = this.pieces.slice(count);
    const stretch = new Float32Array(taken.reduce((total, samples) => total + samples.length, 0));
    for (const [index, samples] of taken.entries()) stretch.set(samples, index * samples.length);
    return stretch;
  }
}
