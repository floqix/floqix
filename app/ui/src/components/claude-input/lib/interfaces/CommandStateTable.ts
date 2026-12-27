// A value for each state a command in the background can be in (see BackgroundCommand),
// such as where it comes in a list or the colour of its square.
export interface CommandStateTable<Value> {
  running: Value;
  finished: Value;
  failed: Value;
  stopped: Value;
}
