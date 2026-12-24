// The host-server command (see CLAUDE.md, beside src/), which the container has:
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
//
// The server listens at HOST_SERVER_SOCKET, keeps its records in HOST_SERVER_DATA, and gives
// claude the program HOST_SERVER_BROWSER as its browser, when they're set, as the tests and
// linux/floqix set them. The container leaves them to the defaults, below and in Processes.
// HOST_SERVER_LOGIN, which linux/floqix sets too, has the server, and what it runs, take on
// the environment of a terminal of the user's (see LoginEnvironment).
// HOST_SERVER_UPDATE_CLAUDE, which the container sets, has the server update Claude Code as
// it starts (see ClaudeUpdate). A Linux host's is the user's own, for them to update.
import { spawn } from 'node:child_process';
import net from 'node:net';
import { ClaudeUpdate } from './claudeUpdate.ts';
import { LoginEnvironment } from './loginEnvironment.ts';
import { OpenedLink } from './openedLink.ts';
import { Pairing } from './pairing.ts';
import { PipedInput } from './pipedInput.ts';
import { Processes } from './processes/processes.ts';
import { Server } from './server/server.ts';
import { Setup } from './setup/setup.ts';
import { SetupProblem } from './setupProblem.ts';
import { Ssh } from './ssh.ts';
import { StopSignals } from './stopSignals.ts';

const SOCKET = process.env.HOST_SERVER_SOCKET || '/tmp/host-server.sock';
const DATA = process.env.HOST_SERVER_DATA || '/var/lib/host-server';
const BROWSER = process.env.HOST_SERVER_BROWSER || undefined;
const LOGIN = Boolean(process.env.HOST_SERVER_LOGIN);
const UPDATE_CLAUDE = Boolean(process.env.HOST_SERVER_UPDATE_CLAUDE);

// What the server does goes to stderr, which docker logs shows.
function log(message: string) {
  console.error(`host-server: ${message}`);
}

// Runs the server until it's told to stop, as docker stop does, with SIGTERM. Then it ends
// every process it runs, which records how each ended, before it goes. In the container,
// it runs the SSH server too, once a key has been authorized, proves the pairing codes
// that apps' commands left, and updates Claude Code.
async function serve() {
  if (LOGIN) await LoginEnvironment.enter();
  const processes = new Processes({ dataDir: DATA, browser: BROWSER, log });
  const server = await Server.listen(SOCKET, processes, log, new Pairing(DATA));
  log(`listening at ${SOCKET}, with its records in ${DATA}`);
  const ssh = Ssh.start(DATA, log);
  if (UPDATE_CLAUDE) ClaudeUpdate.start(log);
  StopSignals.onStop(async (signal) => {
    log(`${signal}: ending every process`);
    ssh?.stop();
    server.close();
    await processes.shutdown();
  });
}

// Joins this program's input and output to the server, until the app or the server
// closes its end. Once the server's has closed, input is let go of, and the program
// ends when what the server sent last has gone out.
function connect() {
  const socket = net.connect(SOCKET);
  socket.on('connect', () => {
    process.stdin.pipe(socket);
    socket.pipe(process.stdout);
  });
  socket.on('error', (error) => {
    log(`can't reach the server at ${SOCKET}: ${error.message}`);
    process.exitCode = 1;
  });
  socket.on('close', () => process.stdin.destroy());
  // The app's end has gone, as when ssh drops, so nothing more can go out.
  process.stdout.on('error', () => socket.destroy());
}

// Authorizes the app's key (text), keeping the pairing code that came with it (code), if
// any, first, so the app finds it once it can log in, and prints the SSH server's host
// key once the server, which serve starts once there's a key, accepts connections.
async function authorizeKey(text: string, code: string | undefined) {
  const key = Ssh.appKey(text);
  if (!key) {
    log("that isn't an app's SSH key");
    process.exitCode = 2;
    return;
  }
  if (code !== undefined) {
    const valid = Pairing.codeOf(code);
    if (!valid) {
      log("FLOQIX_PAIRING isn't a pairing code");
      process.exitCode = 2;
      return;
    }
    new Pairing(DATA).offer(key, valid);
  }
  const hostKey = Ssh.authorize(DATA, key);
  if (!(await Ssh.acceptsConnections())) {
    log("the SSH server didn't start: docker logs says why");
    process.exitCode = 1;
    return;
  }
  console.log(hostKey);
}

// Runs program with args, on this program's own stdin, stdout and stderr, and exits with
// its exit code, or with 127, as a shell does, when there's no such program.
async function run(program: string, args: string[]) {
  if (LOGIN) await LoginEnvironment.enter();
  const child = spawn(program, args, { stdio: 'inherit' });
  child.once('error', (error) => {
    log(error.message);
    process.exitCode = 127;
  });
  child.once('exit', (code) => (process.exitCode = code ?? 1));
}

const [command = 'serve', ...rest] = process.argv.slice(2);
const [program, ...programArgs] = rest;
try {
  if (command === 'serve' && rest.length === 0) await serve();
  else if (command === 'connect' && rest.length === 0) connect();
  else if (command === 'setup') await Setup.run(rest.join(' '), process.env, await PipedInput.read(process.stdin));
  else if (command === 'authorize') await authorizeKey(rest.join(' '), process.env.FLOQIX_PAIRING);
  else if (command === 'open-link') await OpenedLink.handOver(SOCKET, process.env.HOST_SERVER_PROCESS ?? '', rest.join(' '));
  else if (command === 'run' && program) await run(program, programArgs);
  else {
    log('run it as host-server, to serve, host-server connect, or host-server setup "<the app\'s key>"');
    process.exitCode = 2;
  }
} catch (error) {
  if (error instanceof SetupProblem) console.error(error.message);
  else log(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
