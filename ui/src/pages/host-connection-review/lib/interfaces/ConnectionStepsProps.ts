import type { MockConnection } from '../mockConnection.ts';

// What an option's part of Add a host takes: the demo's connection to its mock host.
export interface ConnectionStepsProps {
  connection: MockConnection;
}
