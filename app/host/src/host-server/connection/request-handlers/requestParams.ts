// The params of a request, each checked to be what it should as it's read, as anything can
// come in on a connection. An invalid one is rejected, saying why.
import path from 'node:path';
import { FolderPaths } from '../../../folder-paths/folderPaths.ts';
import type { CopyVersion } from '../../../protocol/interfaces/CopyVersion.ts';
import type { FileTexts } from '../../../protocol/interfaces/FileTexts.ts';
import type { FolderCopy } from '../../../protocol/interfaces/FolderCopy.ts';
import type { JsonObject } from '../../../protocol/interfaces/JsonObject.ts';
import type { McpServerCopy } from '../../../protocol/interfaces/McpServerCopy.ts';
import { Protocol } from '../../../protocol/protocol.ts';
import { Refusal } from '../../../refusal/refusal.ts';

export class RequestParams {
  // What the hash of a copy is (see CopyHash).
  private static readonly HASH = /^[0-9a-f]{64}$/;

  private readonly params: JsonObject;
  private readonly local: boolean;

  // The params as they came in, to the host server on the local machine (local) or another.
  constructor(params: JsonObject, local = false) {
    this.params = params;
    this.local = local;
  }

  // The param called name, as a string.
  text(name: string) {
    const value = this.params[name];
    if (typeof value !== 'string') throw new Refusal(`${name} has to be a string.`);
    return value;
  }

  // The same, or undefined when the request leaves it out.
  textIfAny(name: string) {
    return this.params[name] === undefined ? undefined : this.text(name);
  }

  texts(name: string) {
    const value = this.params[name];
    if (!Array.isArray(value) || !value.every((each) => typeof each === 'string')) throw new Refusal(`${name} has to be an array of strings.`);
    return value;
  }

  count(name: string, least: number) {
    const value = this.params[name];
    if (typeof value !== 'number' || !Number.isSafeInteger(value) || value < least) {
      throw new Refusal(`${name} has to be an integer, ${least} or more.`);
    }
    return value;
  }

  flag(name: string) {
    const value = this.params[name];
    if (value !== undefined && typeof value !== 'boolean') throw new Refusal(`${name} has to be true or false.`);
    return value === true;
  }

  // The claude to run called name, with its program and its environment, or undefined when the
  // request leaves it out. Only the server on the local machine takes one.
  claudeIfAny(name: string) {
    const value = this.params[name];
    if (value === undefined) return undefined;
    if (!this.local) throw new Refusal('Only the host server on the local machine runs a claude that the app gives.');
    if (typeof value === 'object' && value !== null && 'program' in value && typeof value.program === 'string' && 'env' in value && RequestParams.isTexts(value.env)) {
      return { program: value.program, env: value.env };
    }
    throw new Refusal(`${name} has to have a program, a string, and env, an object of strings.`);
  }

  // The files called name, the text of each by its path in their folder, or undefined when
  // the request leaves them out. A path that leads out of the folder is refused, so that
  // nothing is written outside it.
  filesIfAny(name: string) {
    const value = this.params[name];
    if (value === undefined) return undefined;
    if (!RequestParams.isTexts(value)) throw new Refusal(`${name} has to be an object of strings.`);
    const outside = Object.keys(value).find((file) => !FolderPaths.isFile(file));
    if (outside !== undefined) throw new Refusal(`${name} can't have a file at ${JSON.stringify(outside)}.`);
    return value;
  }

  private static isTexts(value: unknown): value is FileTexts {
    return typeof value === 'object' && value !== null && !Array.isArray(value) && Object.values(value).every((each) => typeof each === 'string');
  }

  // The param called name, as an object.
  object(name: string): JsonObject {
    const value = this.params[name];
    if (typeof value !== 'object' || value === null || Array.isArray(value)) throw new Refusal(`${name} has to be an object.`);
    return { ...value };
  }

  // The params of the object called name, or undefined when the request leaves it out.
  paramsIfAny(name: string) {
    return this.params[name] === undefined ? undefined : new RequestParams(this.object(name));
  }

  // The params of each object in the array called name.
  each(name: string) {
    const value = this.params[name];
    if (!Array.isArray(value) || !value.every((each) => typeof each === 'object' && each !== null)) throw new Refusal(`${name} has to be an array of objects.`);
    return value.map((each) => new RequestParams(each));
  }

  // These params as a version of a skill or a plugin (see CopyVersion). Its name and its hash name
  // folders on the host, so one that could lead anywhere else is refused.
  copyVersion(): CopyVersion {
    const hash = this.text('hash');
    if (!RequestParams.HASH.test(hash)) throw new Refusal('hash has to be a SHA-256 in hexadecimal.');
    return { name: this.copyName(), hash };
  }

  // These params as a copy of a skill or a plugin, with its files (see FolderCopy).
  folderCopy(): FolderCopy {
    const files = this.each('files').map((file) => ({ path: file.text('path'), data: file.text('data'), executable: file.flag('executable') }));
    return { name: this.copyName(), files };
  }

  private copyName() {
    const name = this.text('name');
    if (!FolderPaths.isFolderName(name)) throw new Refusal(`A copy can't be called ${JSON.stringify(name)}.`);
    return name;
  }

  // These params as an MCP server (see McpServerCopy).
  mcpServer(): McpServerCopy {
    return { name: this.text('name'), config: this.object('config') };
  }

  // The folder a request names. A relative path would start from the folder that the server
  // runs in, which the app doesn't know.
  folder() {
    const folder = this.text('folder');
    if (!path.isAbsolute(folder)) throw new Refusal('folder has to be an absolute path.');
    return folder;
  }

  // The same, or undefined when the request leaves it out.
  folderIfAny() {
    return this.params.folder === undefined ? undefined : this.folder();
  }

  signal() {
    if (this.params.signal === undefined) return undefined;
    const known = Protocol.SIGNALS.find((each) => each === this.params.signal);
    if (!known) throw new Refusal(`signal has to be one of ${Protocol.SIGNALS.join(', ')}.`);
    return known;
  }
}
