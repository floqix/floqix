import { SessionReading } from './sessionReading';

// A reading of a session's usage on its way, as the tab first shows.
export class MeasuringReading extends SessionReading {
  processesLine() {
    return 'Measuring…';
  }
}
