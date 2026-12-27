// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the arguments that Claude calls one of the app's own MCP server's tools with, by
// their names. claude checks them against the tool's inputSchema, but a call can come from
// something else on a host, so each is checked here as it's read.
import type { JsonObject } from '../interfaces/JsonObject.ts';

export class ToolInput {
  private readonly input: JsonObject;

  constructor(input: unknown) {
    this.input = typeof input === 'object' && input !== null ? { ...input } : {};
  }

  // The text Claude gave as name, without the spaces around it, or undefined when it gave
  // none, or something else.
  text(name: string) {
    return this.textOrEmpty(name) || undefined;
  }

  // The same, but '' when Claude gave an empty one, as it does to leave nothing of what's
  // there now.
  textOrEmpty(name: string) {
    const value = this.input[name];
    return typeof value === 'string' ? value.trim() : undefined;
  }

  // The texts Claude gave as name, in an array, each as text has it, without any that's empty
  // or something else. One given by itself counts too, as a model sometimes writes a single one
  // so.
  texts(name: string) {
    return [this.input[name]].flat().flatMap((value) => (typeof value === 'string' && value.trim() ? [value.trim()] : []));
  }

  // The whole number Claude gave as name, or undefined when it gave none, or something else.
  // Digits in a string count too, as a model sometimes writes a number so.
  integer(name: string) {
    const value = this.input[name];
    const number = typeof value === 'string' && /^\d+$/.test(value.trim()) ? Number(value) : value;
    return typeof number === 'number' && Number.isSafeInteger(number) ? number : undefined;
  }

  // Whether Claude set name to true.
  flag(name: string) {
    return this.input[name] === true;
  }
}
