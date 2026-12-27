// The speech model's generation config, which says how it's to write (see Transcriber),
// as its generation.json has it, in Hugging Face's names: the token that starts a text,
// the one that says it's to have no timestamps and the one that ends it, and those it
// never writes, or not first, such as one for a sound that isn't speech.
export interface GenerationConfig {
  decoder_start_token_id: number;
  no_timestamps_token_id: number;
  eos_token_id: number;
  suppress_tokens: number[];
  begin_suppress_tokens: number[];
}
