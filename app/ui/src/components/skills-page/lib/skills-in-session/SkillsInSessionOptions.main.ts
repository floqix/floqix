import type { SessionCustomizations } from '../../../../lib/customizations/customized-projects/session-customizations/sessionCustomizations.main.ts';

// The session that SkillsInSession lists your skills for.
export interface SkillsInSessionOptions {
  // The folder it works in on the local machine, left out for a session on a host, where Claude
  // finds none of the local machine's skills by itself.
  folder?: string;
  // What it has by its project's switches, when it's in a project.
  customizations?: SessionCustomizations;
}
