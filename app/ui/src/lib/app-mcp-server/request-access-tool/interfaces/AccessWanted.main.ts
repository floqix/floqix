import type { ProjectSessions } from '../../projectSessions.main.ts';

// The access Claude asks for with RequestAccessTool: that the sessions in its own project
// (own) may read those in another (project), and why (reason).
export interface AccessWanted {
  own: ProjectSessions;
  project: ProjectSessions;
  reason: string;
}
