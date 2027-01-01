import type { HealthCheckResult } from '../../../../host/src/protocol/interfaces/HealthCheckResult.ts';

// How a host is, the local machine too: whether a session would work there, which is more than
// whether the app can reach it (see HostHealthMonitor in hostHealthMonitor.main.ts).
export interface HostHealth {
  // Its status:
  // - 'healthy': every health check passed there when they last ran, and Claude hasn't been
  //   refused in a chat there since.
  // - 'unhealthy': the app can reach it, but a session wouldn't work there: a health check
  //   fails, or Claude was refused.
  // - 'connecting': the app tries to reach it because you asked, or has just reached it, and
  //   the health checks there haven't run yet.
  // - 'offline': the app can't reach it, or it no longer answers.
  // - 'unknown': the app can reach it, which is all it knows, as its host server is from
  //   before the health checks. Updating the container or the SSH host puts that right.
  status: string;
  // The health checks that fail there, by name (see HealthCheckName in
  // app/host/src/protocol/protocol.ts), for what helps put the host right: none unless it's
  // unhealthy. A newer host server may name one that this app doesn't know.
  failed: string[];
  // What each health check found, while the host is healthy or unhealthy. A host server from
  // before it said so leaves this out, and says only which of them fail. A newer one may have
  // run one that this app doesn't know.
  results?: HealthCheckResult[];
  // When they ran, as a Date.now() time, while the host is healthy or unhealthy. A host server
  // from before the health checks has none.
  checkedAt?: number;
  // Whether they run now: because the app asked for that, or as the first since the app
  // connected to the host haven't ended yet.
  checking: boolean;
  // Whether Claude's sign-in there was refused in a chat, and hasn't worked since, which the
  // health checks can't tell.
  signInRefused: boolean;
  // Why the app couldn't reach the host the last time it tried, while it can't, in the words of
  // what kept it from doing so, such as ssh's.
  whyOffline?: string;
}
