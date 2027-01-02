import type { SessionCustomizations } from '../../../../../lib/customizations/customized-projects/session-customizations/sessionCustomizations.main.ts';
import type { SessionSkillsFolder } from '../session-skills/session-skills-folder/sessionSkillsFolder.main.ts';

// What the app has a session's claude have of what you've added to Claude, beyond what Claude Code
// finds by itself where it works (see ClaudeStarter and SessionSettings).
export interface SessionAdditions {
  // The folder the skills installed in the chat's session are linked into, for claude to load
  // (see SessionSkillsFolder).
  skillsFolder: SessionSkillsFolder;
  // What it has of it by its project's switches, for a session in a project.
  customizations?: SessionCustomizations;
}
