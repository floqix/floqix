// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what a test has the mock claude do in place of its own turn (see MockClaudeCli):
// the turns it answers with, what the commands in them printed, and the models it offers, such
// as to have Claude ask before an edit, start subagents or run a command in the background. An
// end-to-end test has the app in a process of its own, so it writes this to a file, and starts
// the app with --mock-claude=<file>.
import fs from 'node:fs';
import { AppFlags } from '../../app-flags/appFlags.main.ts';
import type { CommandOutputs } from './interfaces/CommandOutputs.main.ts';
import type { MockScript } from './interfaces/MockScript.main.ts';

export class MockClaudeCliFeeder {
  // What the file says that the app was started with, as it was then.
  private static readonly GIVEN = MockClaudeCliFeeder.readGiven();

  // What a test has the mock do, or undefined when none says, and it answers with its own turn.
  static script() {
    return MockClaudeCliFeeder.GIVEN;
  }

  // Whether a test has the mock offer models, which it has none of by itself.
  static offersModels() {
    return MockClaudeCliFeeder.GIVEN?.models !== undefined;
  }

  // What the file at path has the mock do (see MockScript): JSON of { turns, outputs, models },
  // each turn a list of { at, line }, and after for one that has it, as MockMessage has them, but
  // for each line being one of claude's messages, as an object, rather than its line of JSON;
  // outputs, which may be left out, the text each command printed by its task's ID; and models,
  // which may be too, the models it offers. Throws when the file can't be read or isn't that.
  static read(path: string): MockScript {
    // Checked below, as the file is written by hand, or by a test.
    const { turns, outputs = {}, models } = JSON.parse(fs.readFileSync(path, 'utf8')) as { turns?: unknown; outputs?: unknown; models?: unknown };
    if (!Array.isArray(turns) || turns.length === 0 || !turns.every(MockClaudeCliFeeder.isTurn)) {
      throw new Error(`${path} doesn't hold { turns }, each a list of { at, line }.`);
    }
    if (typeof outputs !== 'object' || outputs === null || !Object.values(outputs).every((output) => typeof output === 'string')) {
      throw new Error(`${path} has outputs that aren't each a command's text by its task's ID.`);
    }
    if (models !== undefined && !MockClaudeCliFeeder.isObjects(models)) throw new Error(`${path} has models that aren't a list of objects.`);
    return {
      turns: turns.map((turn) => turn.map(({ line, ...when }) => ({ ...when, line: JSON.stringify(line) }))),
      // Each of its values was checked to be text above.
      outputs: outputs as CommandOutputs,
      ...(models ? { models } : {}),
    };
  }

  // What the file that --mock-claude names says, or undefined when it names none. One that can't
  // be read leaves the mock answering as without it, and says why.
  private static readGiven() {
    const file = AppFlags.MOCK_CLAUDE.value();
    if (!file) return undefined;
    try {
      return MockClaudeCliFeeder.read(file);
    } catch (error) {
      console.error(`Not answering with the turns in ${file}: ${error instanceof Error ? error.message : error}`);
      return undefined;
    }
  }

  private static isObjects(value: unknown): value is object[] {
    return Array.isArray(value) && value.every((each) => typeof each === 'object' && each !== null);
  }

  // Whether value is a turn as read reads it: a list of { at, line }, line an object, with
  // after in it or not.
  private static isTurn(value: unknown): value is { at: number; line: object; after?: string }[] {
    return (
      Array.isArray(value) &&
      value.every((message: unknown) => {
        if (typeof message !== 'object' || message === null || !('at' in message) || !('line' in message)) return false;
        if ('after' in message && typeof message.after !== 'string') return false;
        return typeof message.at === 'number' && typeof message.line === 'object' && message.line !== null;
      })
    );
  }
}
