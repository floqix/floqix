// Runs in the speech process (see speechProgram.main.ts), without Electron, so its test can
// load it.

// The words, and pieces of words, that the speech model writes with (see Transcriber), each
// known to it by a number, its token.
//
// The model's file gives them as GPT-2 did, whose vocabulary this is: a piece is some bytes
// of the text, which may end in the middle of a letter such as é, and each byte is written
// as one character, so that every piece can be seen. A byte that's a visible character by
// itself is that character, and the others, such as the space, are characters from 256 on,
// in the bytes' order.
export class Vocabulary {
  // The bytes that aren't visible characters by themselves, in order.
  private static readonly HIDDEN = [...Array(256).keys()].filter((byte) => byte <= 32 || (byte >= 127 && byte <= 160) || byte === 173);

  // Each piece, by its token.
  private readonly pieces: string[] = [];

  // tokens is each piece's token, by the piece, as the model's file gives them.
  constructor(tokens: Record<string, number>) {
    for (const [piece, token] of Object.entries(tokens)) this.pieces[token] = piece;
  }

  // The text that tokens spell. A token without a piece, such as one that marks a time,
  // spells nothing.
  text(tokens: number[]) {
    const written = tokens.map((token) => this.pieces[token] ?? '').join('');
    return new TextDecoder().decode(Uint8Array.from(written, Vocabulary.byteOf));
  }

  private static byteOf(character: string) {
    const code = character.charCodeAt(0);
    return code < 256 ? code : Vocabulary.HIDDEN[code - 256];
  }
}
