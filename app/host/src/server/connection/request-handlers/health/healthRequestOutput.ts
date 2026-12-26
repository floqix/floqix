// What the health checks found, or a promise of it when they run first.
import type { HealthReport } from '../../../../interfaces/HealthReport.ts';
import type { Requests } from '../../../../interfaces/Requests.ts';
import { RequestOutput } from '../requestOutput.ts';

export class HealthRequestOutput extends RequestOutput {
  readonly result: Requests['health']['result'] | Promise<Requests['health']['result']>;

  // Without a report, the checks haven't found anything yet.
  constructor(report: HealthReport | undefined | Promise<HealthReport | undefined>) {
    super();
    this.result = report instanceof Promise ? report.then(HealthRequestOutput.resultOf) : HealthRequestOutput.resultOf(report);
  }

  private static resultOf(report: HealthReport | undefined) {
    return report ? { report } : {};
  }
}
