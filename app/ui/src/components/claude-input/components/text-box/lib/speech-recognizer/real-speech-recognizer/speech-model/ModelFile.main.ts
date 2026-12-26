// A file of the speech model (see SpeechModel): its name in the model's folder, where it's
// downloaded from, its size in bytes, and the SHA-256 it must have, in hex.
export interface ModelFile {
  name: string;
  url: string;
  bytes: number;
  sha256: string;
}
