// How the speech model is to write (see Transcriber), as its generation.json says, in
// Hugging Face's names: the token that starts a text, the one that says it's to have no
// times in it and the one that ends it, and those it never writes, or not first, such as one
// for a sound that isn't speech.
export interface GenerationRules {
  decoder_start_token_id: number;
  no_timestamps_token_id: number;
  eos_token_id: number;
  suppress_tokens: number[];
  begin_suppress_tokens: number[];
}
