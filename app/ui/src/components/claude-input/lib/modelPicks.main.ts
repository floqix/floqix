// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the model and effort level picked for a chat's message (see ModelPick in
// src/lib/bridge.ts), checked as the page sends them, before they go to claude, and the
// arguments claude starts with for them (see TabClaude in tabClaude.main.ts).
import type { ModelPick } from '../../../lib/bridge.ts';

export class ModelPicks {
  // Neither picked: Claude Code's own settings choose both.
  static readonly NONE: ModelPick = {};

  // The effort levels claude's --effort takes.
  private static readonly EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

  // A model's name as claude's --model takes it: an alias, such as sonnet or opus[1m], or a
  // model's ID, such as claude-opus-4-8, or a cloud platform's ID for one, with dots,
  // colons, slashes or an @. Never one that starts with a dash, which claude would read as
  // an option of its own.
  private static readonly MODEL = /^[A-Za-z0-9][\w.:@/[\]-]*$/;

  // Why the app won't hand pick on to claude, as the page sent it, or undefined when it
  // can: the model and the effort level must each be left out or one that claude
  // takes. A pick saved before they were left out may
  // have null for them, which is the same.
  static problemWith(pick: ModelPick) {
    // What the page sends comes in as JSON, so each field is checked here before it's used.
    if (typeof pick !== 'object' || pick === null) return "The app couldn't tell which model was picked.";
    const { model, effort } = pick;
    if (model != null && (typeof model !== 'string' || !ModelPicks.MODEL.test(model))) return `The app doesn't know the model "${String(model)}".`;
    if (effort != null && (typeof effort !== 'string' || !ModelPicks.EFFORTS.includes(effort))) return `The app doesn't know the effort level "${String(effort)}".`;
    return undefined;
  }

  // The arguments claude starts with for pick: --model and --effort, for each one picked.
  static args(pick: ModelPick) {
    return [...(pick.model ? ['--model', pick.model] : []), ...(pick.effort ? ['--effort', pick.effort] : [])];
  }
}
