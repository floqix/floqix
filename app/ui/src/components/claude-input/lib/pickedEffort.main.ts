// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the settings that have claude work at an effort level that's picked in a chat, as
// its --settings flag takes them. The CLAUDE_CODE_EFFORT_LEVEL environment variable, which
// Claude Code's settings or the environment claude runs in may set, outranks every other way
// to pick a level, /effort and --effort among them. As the user asked, the app takes the level
// it gives for the default that a chat starts at, which one picked in the chat overrides: these
// settings empty the variable, for which claude does as if it weren't set. For a chat that has
// picked no level, claude is started without them, so it works as it does in a terminal, where
// the variable outranks a skill's or a subagent's own level too.
export class PickedEffort {
  // What empties the variable, as an env setting, which outranks both the one in Claude Code's
  // settings files and the environment claude runs in.
  private static readonly NO_VARIABLE = { CLAUDE_CODE_EFFORT_LEVEL: '' };

  // The settings that claude starts with for the level picked (effort), which --effort gives it
  // (see ModelPicks.args), or none when it's left out.
  static startSettings(effort?: string) {
    return effort === undefined ? {} : { env: PickedEffort.NO_VARIABLE };
  }

  // The settings that switch claude, as it runs, to the level effort (see
  // ClaudeClient.applyFlagSettings), or when it's left out, to the model's own default, which
  // claude takes as null.
  static switchSettings(effort?: string) {
    return { env: PickedEffort.NO_VARIABLE, effortLevel: effort ?? null };
  }
}
