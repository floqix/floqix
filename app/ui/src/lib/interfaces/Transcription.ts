// What was said in some speech (text), or '' when nobody spoke in it, or what kept it from
// being transcribed (error), and then no text.
export interface Transcription {
  text?: string;
  error?: string;
}
