// host-server authorize <key>: authorizes an app's key on the container's SSH server, as
// setup runs it in the container, and prints the server's host key.
import { Pairing } from './pairing.ts';
import { ServerLog } from './serverLog.ts';
import { ServerSettings } from './serverSettings.ts';
import { Ssh } from './ssh.ts';
import { SshKeys } from './sshKeys.ts';

export class AuthorizeCommand {
  // Authorizes the app's key (text), keeping the pairing code that came with it (code), if
  // any, first, so the app finds it once it can log in, and prints the SSH server's host
  // key once the server, which ServeCommand starts once there's a key, accepts connections.
  static async run(text: string, code: string | undefined) {
    const key = SshKeys.appKey(text);
    if (!key) {
      ServerLog.write("that isn't an app's SSH key");
      process.exitCode = 2;
      return;
    }
    if (code !== undefined) {
      const valid = Pairing.codeOf(code);
      if (!valid) {
        ServerLog.write("FLOQIX_PAIRING isn't a pairing code");
        process.exitCode = 2;
        return;
      }
      new Pairing(ServerSettings.DATA).offer(key, valid);
    }
    const hostKey = SshKeys.authorize(ServerSettings.DATA, key);
    if (!(await Ssh.acceptsConnections())) {
      ServerLog.write("the SSH server didn't start: docker logs says why");
      process.exitCode = 1;
      return;
    }
    console.log(hostKey);
  }
}
