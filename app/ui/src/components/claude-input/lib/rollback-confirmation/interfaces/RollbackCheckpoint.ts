// Where a rollback restores the files Claude changed from (see RollbackConfirmation): claude's
// checkpoint at the message with the ID messageId, the one you sent that starts the turn rolled
// back, in claude's session sessionId, left out when there's none to restore them from, which
// worked in the folder cwd, left out where the app started.
export interface RollbackCheckpoint {
  messageId: string;
  sessionId?: string;
  cwd?: string;
}
