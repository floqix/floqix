// Runs in the main process (see the top of main.ts): says which notifications the app shows: the
// system's own, or in an app started with --hidden, a mock of them.
import { AppFlags } from '../../../../../../lib/app-flags/appFlags.main.ts';
import { MockSystemNotifications } from './mockSystemNotifications.main.ts';
import { RealSystemNotifications } from './realSystemNotifications.main.ts';
import type { SystemNotifications } from './systemNotifications.main.ts';

export class SystemNotificationsProvider {
  // The system's notifications.
  static get(): SystemNotifications {
    return AppFlags.HIDDEN.isGiven() ? new MockSystemNotifications() : new RealSystemNotifications();
  }
}
