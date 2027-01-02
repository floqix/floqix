import type { LinkedSkills } from '../../../../../../../host/src/linked-skills/linkedSkills.ts';
import type { HostClient } from '../../../../host-clients/host-client/hostClient.main.ts';

// For the tests: what there is on the local machine that a test's project is on (see
// TestSessionCustomizations), each of which a test can leave out.
export interface TestLocalMachine {
  // Your personal skills' folder, or the one that Claude Code has.
  personal?: string;
  // The links that claude loads the skills in your list through, or ones in a folder of the test's own.
  links?: LinkedSkills;
  // The app's client of the host server there, or one that never reaches it.
  client?: HostClient;
}
