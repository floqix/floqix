// Says how this host is (see HostHealth), which checks itself from then on, until the
// connection that asked has closed.
import type { HostHealth } from '../../../hostHealth.ts';
import type { Listener } from '../../../interfaces/Listener.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { HealthRequestInput } from './healthRequestInput.ts';
import { HealthRequestOutput } from './healthRequestOutput.ts';

export class HealthRequestHandler extends RequestHandler {
  private readonly connection: Listener;
  private readonly health: HostHealth;

  // For connection, on a server whose host is as health says.
  constructor(connection: Listener, health: HostHealth) {
    super();
    this.connection = connection;
    this.health = health;
  }

  isMatch(given: RequestInput) {
    return given.method === 'health';
  }

  handle(given: RequestInput) {
    const { now, claude } = new HealthRequestInput(given);
    if (!now) return HealthRequestOutput.now(this.health.report(this.connection, claude));
    return HealthRequestOutput.later(this.health.checkNow(this.connection, claude).then(HealthRequestOutput.resultOf));
  }
}
