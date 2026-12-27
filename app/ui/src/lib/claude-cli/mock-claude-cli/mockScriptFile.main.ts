// The file --mock-claude=<file> names, which says what the mock claude does in place of its
// own turn, read for MockClaudeCli beside this file.
import fs from 'node:fs';
import type { BackgroundOutputs } from './interfaces/BackgroundOutputs.main.ts';
import type { MockScript } from './interfaces/MockScript.main.ts';

export class MockScriptFile {
  // What a mock claude does in place of its own turn (see MockScript), as the file at
  // path says, as the e2e tests give an app started with --mock-claude=<file> (see
  // ClaudeStart): JSON of { turns, outputs }, each turn a list of { at, line }, and after
  // for one that has it, as MockMessage has them, but for each line being one of claude's
  // messages, as an object, rather than its line of JSON, and outputs, which may be left out,
  // the text each command printed by its task's ID. Throws when the file can't be read or
  // isn't that.
  static read(path: string): MockScript {
    // Checked below, as the file is written by hand, or by a test.
    const { turns, outputs = {} } = JSON.parse(fs.readFileSync(path, 'utf8')) as { turns?: unknown; outputs?: unknown };
    if (!Array.isArray(turns) || turns.length === 0 || !turns.every(MockScriptFile.isTurn)) {
      throw new Error(`${path} doesn't hold { turns }, each a list of { at, line }.`);
    }
    if (typeof outputs !== 'object' || outputs === null || !Object.values(outputs).every((output) => typeof output === 'string')) {
      throw new Error(`${path} has outputs that aren't each a command's text by its task's ID.`);
    }
    return {
      turns: turns.map((turn) => turn.map(({ line, ...when }) => ({ ...when, line: JSON.stringify(line) }))),
      // Each of its values was checked to be text above.
      outputs: outputs as BackgroundOutputs,
    };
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
