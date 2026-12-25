// The models claude offers, and the model and effort level Claude Code's settings give,
// for the pickers under every chat's text box (see ModelPicker and EffortPicker). claude
// is asked once, as the first picker shows (see ModelSettings in
// src/components/claude-input/lib/modelSettings.main.ts), as it takes a few seconds to start,
// and each run of a chat that has picked neither says the settings again, so a change made
// to them shows from the next message on.
//
// One ClaudeModels keeps them for the whole page, as the settings are the user's, a
// service that components are handed rather than import: renderer.tsx makes it as the
// page loads and provides it (ClaudeModels.Context), and a picker gets it with
// ClaudeModels.useClaudeModels.
import { createContext, useContext, useSyncExternalStore } from 'react';
import type { ClaudeSettings, ModelChoice } from '@/lib/bridge';

export class ClaudeModels {
  // Hands the one ClaudeModels down from renderer.tsx to every part of the page. It holds
  // null outside it, where there's none.
  static readonly Context = createContext<ClaudeModels | null>(null);

  // claude's own name for its default model, which the pickers' Default stands for in
  // place of it (see current).
  private static readonly CLAUDE_DEFAULT = 'default';

  // What Claude Code's settings give, as claude last said, and the models it offers.
  private claudeSettings: ClaudeSettings | undefined;
  private choices: ModelChoice[] = [];
  // Whether claude has been asked yet (see ask).
  private asked = false;
  private readonly listeners = new Set<() => void>();
  // Goes up with each change, for React to tell one state from the next.
  private version = 0;

  // The ClaudeModels that renderer.tsx made, for a picker, which draws again each time
  // what claude says changes. The first to ask has claude asked.
  static useClaudeModels(): ClaudeModels {
    const models = useContext(ClaudeModels.Context);
    if (!models) throw new Error('useClaudeModels found no ClaudeModels.Context above it (see renderer.tsx).');
    useSyncExternalStore(models.subscribe, models.getVersion);
    return models;
  }

  // What Claude Code's settings give, or undefined until claude has said, which is never
  // when claude isn't installed, and then the pickers show nothing.
  settings() {
    return this.claudeSettings;
  }

  // The current models claude offers, its aliases for them, such as opus and sonnet, but
  // for its own default, which the pickers' Default stands for (see the top of
  // ModelPicker).
  current() {
    return this.choices.filter((choice) => !choice.older && choice.value !== ClaudeModels.CLAUDE_DEFAULT);
  }

  // The older models claude offers, which the model menu folds away.
  older() {
    return this.choices.filter((choice) => choice.older);
  }

  // Whether model, as picked, is one of the older models.
  isOlder(model: string | null) {
    return this.choiceOf(model)?.older === true;
  }

  // The name of the model a chat works with when model is picked, such as "Sonnet 5.5":
  // when it's null, the one Claude Code's settings give; when claude doesn't offer it,
  // such as a model picked before claude stopped offering it, the name it was picked by.
  runs(model: string | null) {
    if (model === null) return this.claudeSettings?.model ?? '';
    return this.choiceOf(model)?.runs ?? model;
  }

  // The effort levels of the model a chat works with when model is picked, low to high, by
  // the names claude's --effort takes: when it's null, those of the model Claude Code's
  // settings give, which claude offers under its name, or else as its default. Undefined
  // for a model claude doesn't describe, as before it has said what it offers.
  levelsOf(model: string | null) {
    const choice = model === null ? (this.choices.find((each) => each.runs === this.claudeSettings?.model) ?? this.choiceOf(ClaudeModels.CLAUDE_DEFAULT)) : this.choiceOf(model);
    return choice?.levels;
  }

  private choiceOf(model: string | null) {
    return this.choices.find((choice) => choice.value === model);
  }

  // Asks claude, once, for what its settings give and the models it offers, and follows
  // each run that says the settings again from then on. A run that has said them already
  // is newer than claude's first answer.
  private ask() {
    if (this.asked) return;
    this.asked = true;
    window.claude.onSettings(this.takeSettings);
    void window.claude.settings().then((options) => {
      if (!options) return;
      this.claudeSettings ??= options.settings;
      this.choices = options.choices;
      this.changed();
    });
  }

  private readonly takeSettings = (settings: ClaudeSettings) => {
    this.claudeSettings = settings;
    this.changed();
  };

  private readonly subscribe = (listener: () => void) => {
    this.ask();
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getVersion = () => this.version;

  private changed() {
    this.version++;
    for (const listener of this.listeners) listener();
  }
}
