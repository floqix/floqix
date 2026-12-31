// For the tests of HostHealthMonitor: a mock host server in the test's process, joined to the
// app as MockHostServer is, which says how its host is as the test has it (report), says
// nothing while it hangs (hang), or can't say, as one from before the health checks (old). It
// keeps what the app asked it about that (asked).
import { PassThrough } from 'node:stream';
import type { HealthReport } from '../../../../../host/src/protocol/interfaces/HealthReport.ts';
import type { Requests } from '../../../../../host/src/protocol/interfaces/Requests.ts';
import { Protocol, type Method } from '../../../../../host/src/protocol/protocol.ts';
import type { OutputEventBody } from '../../../../../host/src/protocol/interfaces/OutputEventBody.ts';
import type { ProcessEvent } from '../../../../../host/src/protocol/interfaces/ProcessEvent.ts';
import type { ServerMessage } from '../../../../../host/src/protocol/interfaces/ServerMessage.ts';
import { JsonLines } from '../../jsonLines.main.ts';

// A request of the app's: hello, list or health, the last of which has the params given here.
type AppRequest = { id: string; method: Method; params: Requests['health']['params'] };

export class HealthReportingHostServer {
  // Where the app writes its requests, where the answers come back, and the errors, as a
  // command's stdin, stdout and stderr are.
  readonly stdin = new PassThrough();
  readonly stdout = new PassThrough();
  readonly stderr = new PassThrough();
  // What the health checks last found there, or undefined while they haven't run yet (see
  // report).
  private lastReport?: HealthReport;
  // When they last ran, or the test last said what they found, as a Date.now() time.
  private reportedAt = 0;
  // What came with each request for that, in order.
  readonly asked: Requests['health']['params'][] = [];
  private readonly requests = new JsonLines<AppRequest>();
  // Whether it's from before the health checks.
  private isOld = false;
  // Whether it hangs, and the requests that came since.
  private hangs = false;
  private readonly unanswered: AppRequest[] = [];

  constructor(report?: HealthReport) {
    if (report) this.report = report;
    this.stdin.setEncoding('utf8');
    this.stdin.on('data', (chunk: string) => {
      for (const request of this.requests.read(chunk)) this.take(request);
    });
  }

  // The health checks find report from now on, which says how long before now they ran.
  set report(report: HealthReport) {
    this.lastReport = report;
    this.reportedAt = Date.now();
  }

  // One from before the health checks, which knows no request for them.
  static old() {
    const server = new HealthReportingHostServer();
    server.isOld = true;
    return server;
  }

  // Ends it, as ending the command would: its output ends.
  kill() {
    this.stdout.end();
    this.stderr.end();
    return true;
  }

  // From now on, it answers nothing, though the app stays connected to it.
  hang() {
    this.hangs = true;
  }

  // It hangs no more, and answers what the app asked meanwhile.
  recover() {
    this.hangs = false;
    for (const request of this.unanswered.splice(0)) this.answer(request);
  }

  // Sends the app something that a claude there printed, as the part of it that isn't asked for
  // its host's health does while the rest hangs.
  print() {
    const printed: ProcessEvent & OutputEventBody = { process: 'claude', seq: 1, type: 'stdout', data: 'Working on it.\n' };
    this.send({ method: 'event', params: printed });
  }

  private take(request: AppRequest) {
    if (request.method === 'health') this.asked.push(request.params);
    if (this.hangs) this.unanswered.push(request);
    else this.answer(request);
  }

  private answer({ id, method, params }: AppRequest) {
    if (method === 'hello') this.send({ id, result: { protocol: Protocol.VERSION, version: '' } });
    else if (method === 'list') this.send({ id, result: { processes: [] } });
    else if (this.isOld) this.send({ id, error: { message: `The host server has no method called ${method}.` } });
    else this.send({ id, result: { report: this.latest(params.now === true) } });
  }

  // What the health checks last found, with how long ago that is now, or as they find it now,
  // when they're to run first (now).
  private latest(now: boolean) {
    if (now) this.reportedAt = Date.now();
    const { lastReport } = this;
    return lastReport && { ...lastReport, secondsAgo: lastReport.secondsAgo + Math.round((Date.now() - this.reportedAt) / 1000) };
  }

  private send(message: ServerMessage) {
    this.stdout.write(`${JSON.stringify(message)}\n`);
  }
}
