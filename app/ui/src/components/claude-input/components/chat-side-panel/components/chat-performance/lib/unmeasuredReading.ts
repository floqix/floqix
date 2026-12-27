import { SessionReading } from './sessionReading';

// A reading of a session's usage that couldn't be made, or the main process started
// before this page's code was written, so it doesn't know how.
export class UnmeasuredReading extends SessionReading {
  override readonly unmeasured = 'Floqix couldn’t measure this session’s CPU and memory usage. It’s still trying.';

  processesLine() {
    return 'Not measured';
  }
}
