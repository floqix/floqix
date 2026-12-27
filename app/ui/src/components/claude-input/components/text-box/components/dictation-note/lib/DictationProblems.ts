// What a dictation note says for each thing that can go wrong as you dictate (see
// DictationNoteKind), and what to do about it: no microphone, one the app isn't allowed to
// use, one that won't turn on, no speech heard, or speech that couldn't be transcribed.
export interface DictationProblems {
  'no-microphone': string;
  blocked: string;
  'microphone-failed': string;
  'no-speech': string;
  'not-transcribed': string;
}
