// Runs in the speech process (see speechProgram.main.ts), without Electron, so its test can
// load it.
import type { TokenIds } from './interfaces/TokenIds.main.ts';

// The speech model's vocabulary: its tokens, which are the words and pieces of words it
// writes with (see Transcriber), each known to it by its ID, a number.
//
// The model's file gives them as GPT-2 did, whose vocabulary this is: a token is some
// bytes of the text, which may end in the middle of a letter such as é, and each byte is
// written as one character, so that every token can be seen. A byte that's a visible
// character by itself is that character, and the others, such as the space, are
// characters from 256 on, in the bytes' order.
export class Vocabulary {
  // The bytes that aren't visible characters by themselves, in order.
  private static readonly HIDDEN = [...Array(256).keys()].filter((byte) => byte <= 32 || (byte >= 127 && byte <= 160) || byte === 173);

  // Each token, by its ID.
  private readonly tokens: string[] = [];

  // ids has each token's ID, by the token, as the model's file gives them.
  constructor(ids: TokenIds) {
    for (const [token, id] of Object.entries(ids)) this.tokens[id] = token;
  }

  // The text that the tokens with ids spell. An ID without a token here, such as that of
  // a timestamp, spells nothing.
  text(ids: number[]) {
    const written = ids.map((id) => this.tokens[id] ?? '').join('');
    return new TextDecoder().decode(Uint8Array.from(written, Vocabulary.byteOf));
  }

  private static byteOf(character: string) {
    const code = character.charCodeAt(0);
    return code < 256 ? code : Vocabulary.HIDDEN[code - 256];
  }
}
