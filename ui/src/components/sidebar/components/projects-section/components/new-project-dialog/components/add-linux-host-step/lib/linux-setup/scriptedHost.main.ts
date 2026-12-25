// A mock Linux host for the tests of LinuxSetup: a new one, where the app's command has run
// and every script does what it should, except where a test scripts it otherwise. It records
// what the setup asked of it, in order.
import type { ScriptName } from '../hostFiles.main.ts';
import type { SetupHost } from '../interfaces/SetupHost.main.ts';
import type { SetupScript } from '../interfaces/SetupScript.main.ts';
import type { ScriptOutput } from '../script-output/scriptOutput.main.ts';
import { SetupFailure } from '../setupFailure.main.ts';
import type { PortAnswer } from '../../../../lib/portProbe.main.ts';

export class ScriptedHost implements SetupHost {
  // The pairing code of the command that ran there, and the line that reaches the host once
  // its host key is trusted.
  static readonly CODE = '3f9a2b5c7d1e4f60a8b9c0d1e2f3a4b5';
  static readonly REACH = 'floqix@build-box:22 ssh-ed25519 AAAA';

  // What the setup asked of it: a probe, a script, by its name, or trusting its host key.
  readonly asked: string[] = [];
  // What each probe finds, in turn, and how many claude processes run there each time the
  // setup asks, or why it couldn't: the last one stands for every one after it.
  probes: PortAnswer[] = ['open'];
  claudes: (number | null | SetupFailure)[] = [null, 0];
  // Whether the app knows it, and trusts its host key, from an earlier setup.
  known = false;
  trusted = false;
  // What each script prints, by its name, each time it runs, in turn, the last one standing
  // for every one after it. Text that ends in "failed: why" fails for that reason,
  // "refused" stands for a connection the host refused, and "unauthorized" for a login.
  readonly prints: Record<ScriptName, string[]> = {
    pairing: [`floqix: code ${ScriptedHost.CODE}\nfloqix: user dev\n`],
    system: ['floqix: arch x64\nfloqix: os Ubuntu 24.04\n'],
    node: ['floqix$ curl node\n'],
    server: ['Wrote 2 files\n'],
    claude: ['floqix: installing\nfloqix: version 2.1.353\n'],
    service: ['floqix$ systemctl --user restart floqix.service\n'],
    log: ['The end of the log\n'],
  };
  // The scripts that ran, in order.
  readonly scripts: SetupScript[] = [];

  async probe(_signal: AbortSignal) {
    this.asked.push('probe');
    return ScriptedHost.next(this.probes) ?? 'no-answer';
  }

  async run(script: SetupScript, output: ScriptOutput, signal: AbortSignal) {
    signal.throwIfAborted();
    this.asked.push(script.name);
    this.scripts.push(script);
    const text = ScriptedHost.next(this.prints[script.name]) ?? '';
    if (text === 'refused') throw new SetupFailure('The host refused the connection.', 'no-connection');
    if (text === 'unauthorized') throw new SetupFailure("The host refused the app's SSH key.", 'not-authorized');
    const [printed = '', failure] = text.split('failed: ');
    output.print(printed);
    output.end();
    if (failure !== undefined) throw new SetupFailure(failure);
  }

  async isKnown() {
    return this.known;
  }

  async isHostKeyTrusted() {
    return this.trusted;
  }

  async trustHostKey() {
    this.asked.push('trust');
    return ScriptedHost.REACH;
  }

  async runningClaudes() {
    const claudes = ScriptedHost.next(this.claudes) ?? null;
    if (claudes instanceof SetupFailure) throw claudes;
    return claudes;
  }

  // The next of values, or the last again once it's the only one left.
  private static next<Value>(values: Value[]) {
    return values.length > 1 ? values.shift() : values[0];
  }
}
