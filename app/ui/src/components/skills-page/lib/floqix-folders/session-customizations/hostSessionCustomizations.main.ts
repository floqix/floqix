// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what the claude of a session in a project in a container or on an SSH host has of what
// you've added to Claude (see SessionCustomizations): the copies there, and nothing without them, as
// what's on the local machine isn't there. What you've installed on the host itself, Claude has
// there whatever the project's switches say.
import { SessionCustomizations } from './sessionCustomizations.main.ts';

export class HostSessionCustomizations extends SessionCustomizations {
  // What Claude Code finds there, the app doesn't know.
  protected findsSkill() {
    return false;
  }

  protected hasSkill() {
    return false;
  }

  protected hasMcpServer() {
    return false;
  }
}
