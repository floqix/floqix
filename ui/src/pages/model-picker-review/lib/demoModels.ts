import type { DemoEffort } from './interfaces/DemoEffort.ts';
import type { DemoModel } from './interfaces/DemoModel.ts';

// The models and effort levels the demos offer: what claude 2.1.332 listed for a Max
// plan in December 2026, in its answer to the initialize request, which is where the
// picker would take them from, so a model shows up as soon as Claude Code offers it.
export class DemoModels {
  // Every effort level, low to high, by the names Claude Code's own UI gives them, with
  // what each is for.
  static readonly EFFORTS: DemoEffort[] = [
    { value: 'low', name: 'Low', description: 'Quickest, for simple tasks' },
    { value: 'medium', name: 'Medium', description: "Balanced: the current models' own default" },
    { value: 'high', name: 'High', description: 'Thinks longer, for tricky work' },
    { value: 'xhigh', name: 'Extra high', description: 'For long, demanding coding work' },
    { value: 'max', name: 'Max', description: 'Far more tokens and time, for the hardest tasks' },
  ];

  // The levels of every current model.
  private static readonly ALL_LEVELS = ['low', 'medium', 'high', 'xhigh', 'max'];

  // Default, then the four current models, each with what it's for, as claude describes
  // them. Default is no pick at all: Claude Code's settings choose, as they do today,
  // which here is Opus 5.5.
  static readonly CURRENT: DemoModel[] = [
    { value: 'default', name: 'Default', runs: 'Opus 5.5', description: 'Opus 5.5, as your Claude Code settings have it', levels: DemoModels.ALL_LEVELS },
    { value: 'opus', name: 'Opus 5.5', runs: 'Opus 5.5', description: 'For complex work and everyday tasks', levels: DemoModels.ALL_LEVELS },
    { value: 'fable', name: 'Fable 5.2', runs: 'Fable 5.2', description: 'For your toughest challenges', levels: DemoModels.ALL_LEVELS },
    { value: 'sonnet', name: 'Sonnet 5.5', runs: 'Sonnet 5.5', description: 'Most efficient for simpler tasks', levels: DemoModels.ALL_LEVELS },
    { value: 'haiku', name: 'Haiku 5.5', runs: 'Haiku 5.5', description: 'Fastest for quick answers', levels: DemoModels.ALL_LEVELS },
  ];

  // The older models claude still offers, which the menus fold under More models. Opus
  // 4.6 has no Extra high, and Haiku 4.5 no effort levels at all.
  static readonly OLDER: DemoModel[] = [
    { value: 'claude-fable-5-1', name: 'Fable 5.1', runs: 'Fable 5.1', description: '', levels: DemoModels.ALL_LEVELS },
    { value: 'claude-fable-5', name: 'Fable 5', runs: 'Fable 5', description: '', levels: DemoModels.ALL_LEVELS },
    { value: 'claude-opus-5', name: 'Opus 5', runs: 'Opus 5', description: '', levels: DemoModels.ALL_LEVELS },
    { value: 'claude-opus-4-8', name: 'Opus 4.8', runs: 'Opus 4.8', description: '', levels: DemoModels.ALL_LEVELS },
    { value: 'claude-opus-4-7', name: 'Opus 4.7', runs: 'Opus 4.7', description: '', levels: DemoModels.ALL_LEVELS },
    { value: 'claude-opus-4-6', name: 'Opus 4.6', runs: 'Opus 4.6', description: '', levels: ['low', 'medium', 'high', 'max'] },
    { value: 'claude-sonnet-5', name: 'Sonnet 5', runs: 'Sonnet 5', description: '', levels: DemoModels.ALL_LEVELS },
    { value: 'claude-haiku-4-5-20251001', name: 'Haiku 4.5', runs: 'Haiku 4.5', description: '', levels: [] },
  ];

  // The model whose value is value, or Default when there's none.
  static modelOf(value: string) {
    return [...DemoModels.CURRENT, ...DemoModels.OLDER].find((model) => model.value === value) ?? DemoModels.CURRENT[0];
  }

  // Whether the model whose value is value is one of the older ones.
  static isOlder(value: string) {
    return DemoModels.OLDER.some((model) => model.value === value);
  }

  // The effort levels model has, low to high.
  static levelsOf(model: DemoModel) {
    return DemoModels.EFFORTS.filter((effort) => model.levels.includes(effort.value));
  }

  // The level model works at when wanted is the level picked: wanted itself when model
  // has it, or else the highest it has below wanted, as Claude Code falls back; undefined
  // for a model with no levels.
  static effortFor(model: DemoModel, wanted: string) {
    const upTo = DemoModels.EFFORTS.slice(0, DemoModels.EFFORTS.findIndex((effort) => effort.value === wanted) + 1);
    return upTo.findLast((effort) => model.levels.includes(effort.value));
  }
}
