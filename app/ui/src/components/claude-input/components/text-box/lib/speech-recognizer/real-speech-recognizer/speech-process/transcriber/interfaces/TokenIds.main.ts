// The speech model's tokens, each with its ID (see Vocabulary), as the model's
// vocabulary.json gives them: by the token, written as GPT-2 wrote them.
export interface TokenIds {
  [token: string]: number;
}
