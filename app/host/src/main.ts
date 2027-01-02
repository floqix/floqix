// The host-server command (see CLAUDE.md, beside src/), which the container has. It runs
// the command it's given, each of which has a handler (see CommandHandlers):
//
//   host-server                 runs the server, as the container's main program, or as a
//                               systemd service on an SSH host, and its own SSH server once
//                               an app's key is authorized
//   host-server connect         joins its own input and output to the server, for the app,
//                               which runs it through ssh and docker exec -i
//   host-server stdio           runs the server for one app alone, over its own input and
//                               output, as a child process of the app's on the local machine
//   host-server setup <key>     gets the server running on a host, in the container or as a
//                               service, and authorizes the app's key, from the app's
//                               command (see SetupCommandHandler), which pipes it the
//                               app's pairing code. After the key, --mount <folder> mounts a
//                               folder of the host's in the container
//   host-server authorize <key> authorizes an app's key on the SSH server, which setup
//                               runs where the server does, keeps the pairing code setup hands
//                               it in FLOQIX_PAIRING, if any (see pairingCodes.ts), and prints
//                               the server's host key
//   host-server install-service gives the systemd service that runs the server on an SSH host
//                               the unit of the server's files, as the server updates itself
//   host-server open-link <url> hands the server a page that claude opens in a browser,
//                               for the app to open: claude runs it as its browser, with
//                               its process's name in HOST_SERVER_PROCESS (see
//                               openedLink.ts)
//   host-server run <program>   runs a program, with its arguments, in this one's place, with
//                               the environment a terminal of the user's has
//
// On an SSH host, which runs the server itself rather than in the container, the command is
// packaging/ssh-host/floqix, which takes the same commands.
import { CommandHandlers } from './command-handlers/commandHandlers.ts';
import { CommandInput } from './command-handlers/commandInput.ts';
import { ServerLog } from './server-log/serverLog.ts';
import { SetupProblem } from './host/setupProblem.ts';

try {
  const { exitCode } = await CommandHandlers.handle(CommandInput.of(process.argv.slice(2)));
  process.exitCode = exitCode;
} catch (error) {
  if (error instanceof SetupProblem) console.error(error.message);
  else ServerLog.write(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
