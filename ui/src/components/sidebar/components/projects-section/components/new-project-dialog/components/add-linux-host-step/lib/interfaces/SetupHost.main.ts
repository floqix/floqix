import type { ScriptOutput } from '../script-output/scriptOutput.main.ts';
import type { SetupScript } from './SetupScript.main.ts';
import type { PortAnswer } from '../../../../lib/portProbe.main.ts';

// The Linux host that LinuxSetup sets up: one the app connects to over SSH (SshHost), or a
// mock of one, in an app started with --mock-hosts (MockSshHost) or in the tests
// (ScriptedHost). A method that takes a signal ends when it's aborted, as when you stop the
// setup.
export interface SetupHost {
  // Whether the host's SSH port accepts connections now.
  probe(signal: AbortSignal): Promise<PortAnswer>;
  // Runs script on the host, as the user the app's command ran as, passing what it prints to
  // output as it comes. It resolves once the script has ended, and rejects with a
  // SetupFailure that says why the script failed, or why the app couldn't connect to run it.
  run(script: SetupScript, output: ScriptOutput, signal: AbortSignal): Promise<void>;
  // Whether the app has set up a host at that address before, whose host key it trusts.
  isKnown(): Promise<boolean>;
  // Whether the app trusts the host key that the host presented already, as it does for one
  // it has set up before.
  isHostKeyTrusted(): Promise<boolean>;
  // Trusts the host key that the host presented, and no other for that address, from now on,
  // and gives the line that says how to reach the host (see HostLine).
  trustHostKey(): Promise<string>;
  // How many claude processes run on the host server there, or null when it doesn't respond,
  // as when it isn't running, or speaks another version of the app's protocol. It rejects with
  // a SetupFailure when the app couldn't connect to the host to ask, which says nothing of
  // the server.
  runningClaudes(): Promise<number | null>;
}
