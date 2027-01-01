// Says how this host is (see HostHealth), which checks itself from then on, until the
// connection that asked has closed.
import type { HostHealth } from '../../../hostHealth.ts';
import type { Listener } from '../../../interfaces/Listener.ts';
import { Refusal } from '../../../../protocol/refusal.ts';
import { RequestHandler } from '../requestHandler.ts';
import type { RequestInput } from '../requestInput.ts';
import { HealthRequestInput } from './healthRequestInput.ts';
import { HealthRequestOutput } from './healthRequestOutput.ts';

export class HealthRequestHandler extends RequestHandler {
  private readonly health?: HostHealth;
  private readonly connection: Listener;

  // For connection, on a server that checks its host's health (health), if it does.
  constructor(connection: Listener, health?: HostHealth) {
    super();
    this.health = health;
    this.connection = connection;
  }

  isMatch(given: RequestInput) {
    return given.method === 'health';
  }

  handle(given: RequestInput) {
    if (!this.health) throw new Refusal("This host server doesn't check its host's health.");
    const { now, claude } = new HealthRequestInput(given);
    if (!now) return HealthRequestOutput.now(this.health.report(this.connection, claude));
    return HealthRequestOutput.later(this.health.checkNow(this.connection, claude).then(HealthRequestOutput.resultOf));
  }
}
