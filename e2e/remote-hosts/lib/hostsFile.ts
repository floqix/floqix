import { Programs } from './programs.ts';
import { ThrowawayMachine } from './throwawayMachine.ts';

// The local machine's /etc/hosts, in which a test gives a name an address, for the app to
// find, as DNS has it find any other.
export class HostsFile {
  static async add(name: string, address: string) {
    ThrowawayMachine.check();
    await Programs.check('sudo', ['sh', '-c', `echo '${address} ${name}' >>/etc/hosts`]);
  }
}
