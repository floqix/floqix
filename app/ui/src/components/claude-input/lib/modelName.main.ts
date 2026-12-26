// Runs in the main process (see the top of main.ts): a model's name as Claude Code shows
// it, for the model the chat works with (see modelSettings.main.ts) and the one each
// subagent works with (see claudeSteps.main.ts). It needs nothing of Electron, so the
// tests can load it.
export class ModelName {
  // A model's name from its ID: "claude-opus-5-5" is "Opus 5.5" and
  // "claude-haiku-4-5-20251001" is "Haiku 4.5". An ID of another form, such as an alias
  // like haiku, stays as it is.
  static of(id: string) {
    const parts = /^claude-([a-z]+)-(\d+(?:-\d{1,2})?)(?:-\d{8})?(?:\[\w+\])?$/i.exec(id);
    if (!parts) return id;
    const [, family, version] = parts;
    return `${family[0].toUpperCase()}${family.slice(1)} ${version.replace('-', '.')}`;
  }
}
