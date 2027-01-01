// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: claude's --settings flag, which gives a claude settings of its own, beside those in
// Claude Code's settings files, as it starts (see ClaudeStarter). claude takes only the last
// --settings it's given, so whatever the app sets for a claude goes in one.
export class SettingsFlag {
  // The arguments that start claude with the settings in parts, each of which sets something
  // else, such as what one part of the app needs: none when they set nothing.
  static args(...parts: object[]) {
    const settings: object = Object.assign({}, ...parts);
    return Object.keys(settings).length > 0 ? ['--settings', JSON.stringify(settings)] : [];
  }
}
