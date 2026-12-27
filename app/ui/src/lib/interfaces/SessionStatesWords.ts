// What Claude is doing in a session, in words, for each state of a session, by the state (see
// SessionState in sessionStates.ts, and SessionWords).
export interface SessionStatesWords {
  asking: string;
  waiting: string;
  working: string;
  failed: string;
  unread: string;
  read: string;
}
