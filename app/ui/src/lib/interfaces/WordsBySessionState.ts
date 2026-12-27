// What Claude is doing in a session, in words, for each state it may be in (see SessionState
// and SessionWords).
export interface WordsBySessionState {
  asking: string;
  waiting: string;
  working: string;
  failed: string;
  unread: string;
  read: string;
}
