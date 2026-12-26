// claude's answer to rewind_files, which has it restore the files Claude changed (see
// ClaudeClient.rewindFiles), with the fields the app reads: whether it can (canRewind), why not
// (error), and the files it would change, by their absolute paths, when it's only asked which
// (filesChanged). Each is checked before use.
export interface RewindReply {
  canRewind?: unknown;
  error?: unknown;
  filesChanged?: unknown;
}
