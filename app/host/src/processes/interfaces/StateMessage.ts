// What SessionStatePublisher reads of the two messages in which claude says what goes on in its
// session. claude is another program, whose messages may change, so each field is checked before
// it's used.
export interface StateMessage {
  type?: unknown;
  // session_state_changed, or background_tasks_changed.
  subtype?: unknown;
  // Of session_state_changed: the state, and the session's ID.
  state?: unknown;
  session_id?: unknown;
  // Of background_tasks_changed: every command and subagent that runs in the background now,
  // and whether it's ambient, which is no work of the session's, such as what Claude Code runs
  // for itself. As claude may list null for one, each is read with ?..
  tasks?: { ambient?: unknown }[];
}
