import type { ProjectTab } from '../project-tabs/projectTab.ts';

// A project's page that's open (see Sessions): the project's, by its ID (projectId), on one of its
// tabs (tab). startsOnLimit has it open with the cursor in the limit on the project's concurrent
// sessions, as Change limit opens it, in the chat of a session that waits its turn.
export interface OpenProjectPage {
  projectId: number;
  tab: ProjectTab;
  startsOnLimit?: boolean;
}
