// The host-server command (see CLAUDE.md, beside src/), which the container has. This picks
// which of its commands to run, each a class in a file of its own:
//
//   host-server                 runs the server, as the container's main program, and the
//                               container's SSH server once an app's key is authorized
//   host-server connect         joins its own input and output to the server, for the app,
//                               which runs it through ssh and docker exec -i
//   host-server setup <key>     starts the container on a host and authorizes the app's
//                               key, from the app's command (see setup.ts), which pipes
//                               it the app's pairing code
//   host-server authorize <key> authorizes an app's key on the SSH server, which setup
//                               runs in the container, keeps the pairing code setup hands
//                               it in FLOQIX_PAIRING, if any (see pairing.ts), and prints
//                               the server's host key
//   host-server open-link <url> hands the server a page that claude opens in a browser,
//                               for the app to open: claude runs it as its browser, with
//                               its process's name in HOST_SERVER_PROCESS (see
//                               openedLink.ts)
//   host-server run <program>   runs a program, with its arguments, in this one's place, with
//                               the environment a terminal of the user's has
//
// On a Linux host, which runs the server itself rather than in the container, the command is
// linux/floqix, which serves, connects, hands over a page and runs programs as above.
import { AuthorizeCommand } from './authorizeCommand.ts';
import { ConnectCommand } from './connectCommand.ts';
import { OpenedLink } from './openedLink.ts';
import { PipedInput } from './pipedInput.ts';
import { RunCommand } from './runCommand.ts';
import { ServeCommand } from './serveCommand.ts';
import { ServerLog } from './serverLog.ts';
import { ServerSettings } from './serverSettings.ts';
import { Setup } from './setup/setup.ts';
import { SetupProblem } from './setupProblem.ts';

const [command = 'serve', ...rest] = process.argv.slice(2);
const [program, ...programArgs] = rest;
try {
  if (command === 'serve' && rest.length === 0) await ServeCommand.run();
  else if (command === 'connect' && rest.length === 0) ConnectCommand.run();
  else if (command === 'setup') await Setup.run(rest.join(' '), process.env, await PipedInput.read(process.stdin));
  else if (command === 'authorize') await AuthorizeCommand.run(rest.join(' '), process.env.FLOQIX_PAIRING);
  else if (command === 'open-link') await OpenedLink.handOver(ServerSettings.SOCKET, process.env.HOST_SERVER_PROCESS ?? '', rest.join(' '));
  else if (command === 'run' && program) await RunCommand.run(program, programArgs);
  else {
    ServerLog.write('run it as host-server, to serve, host-server connect, or host-server setup "<the app\'s key>"');
    process.exitCode = 2;
  }
} catch (error) {
  if (error instanceof SetupProblem) console.error(error.message);
  else ServerLog.write(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
