// How the speech model is, which turns what you say into text on the local machine (see
// SpeechModel in the text box's lib/speech-model/speechModel.main.ts): still to be
// downloaded (missing), on its way (downloading), there (ready), or still to be
// downloaded after a download that failed (failed), or that the disk had no room for
// (no-room). With how much of it has come, while it's on its way, and how much there is, in
// MB.
export interface SpeechModelStatus {
  state: 'missing' | 'downloading' | 'ready' | 'failed' | 'no-room';
  downloadedMb: number;
  totalMb: number;
}
