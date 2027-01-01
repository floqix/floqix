// What the health checks found, at once, or once they have run first.
import type { HealthReport } from '../../../../protocol/interfaces/HealthReport.ts';
import type { Requests } from '../../../../protocol/interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class HealthRequestOutput extends RequestOutput {
  readonly result?: Requests['health']['result'];
  readonly later?: Promise<Requests['health']['result']>;

  private constructor(result?: Requests['health']['result'], later?: Promise<Requests['health']['result']>) {
    super();
    this.result = result;
    this.later = later;
  }

  // What they last found. Without a report, they haven't found anything yet.
  static now(report?: HealthReport) {
    return new HealthRequestOutput(HealthRequestOutput.resultOf(report));
  }

  // What they find as they run, once they have (see resultOf).
  static later(result: Promise<Requests['health']['result']>) {
    return new HealthRequestOutput(undefined, result);
  }

  // The answer that says report, or that the checks have found nothing yet.
  static resultOf(report?: HealthReport) {
    return report ? { report } : {};
  }
}
