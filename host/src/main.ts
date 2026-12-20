// The host-server command (see CLAUDE.md, beside src/), which the container has:
//
//   host-server                 runs the server, as the container's main program, and the
//                               container's SSH server once an app's key is let in
//   host-server connect         joins its own input and output to the server, for the app,
//                               which runs it through ssh and docker exec -i
//   host-server setup <key>     starts the container on a host and lets the app's key in,
//                               from the app's snippet (see setup.ts)
//   host-server authorize <key> lets an app's key in to the SSH server, which setup runs
//                               in the container, and prints the server's key
//
// The server listens at HOST_SERVER_SOCKET and keeps its records in HOST_SERVER_DATA, when
// they're set, as the tests set them. The container leaves them to the defaults below.
import fs from 'node:fs';
import net from 'node:net';
import { createProcesses } from './processes.ts';
import { listen } from './server.ts';
import { setup, SetupProblem } from './setup.ts';
import { appKey, authorize, listening, SSH_PORT, SSHD_CONFIG, supervise } from './ssh.ts';

const SOCKET = process.env.HOST_SERVER_SOCKET || '/tmp/host-server.sock';
const DATA = process.env.HOST_SERVER_DATA || '/var/lib/host-server';

// What the server does goes to its errors, which docker logs shows.
function log(message: string) {
  console.error(`host-server: ${message}`);
}

// Runs the server until it's told to stop, as docker stop does, with SIGTERM. Then it ends
// every process it runs, which records how each ended, before it goes. In the container,
// it runs the SSH server too, once a key has been let in.
async function serve() {
  const processes = createProcesses({ dataDir: DATA, log });
  const server = await listen(SOCKET, processes, log);
  log(`listening at ${SOCKET}, with its records in ${DATA}`);
  const stopSsh = fs.existsSync(SSHD_CONFIG) ? supervise(DATA, log) : () => {};
  let stopping = false;
  const stop = (signal: string) => {
    if (stopping) return;
    stopping = true;
    log(`${signal}: ending every process`);
    stopSsh();
    server.close();
    void processes.shutdown().then(() => process.exit(0));
  };
  process.on('SIGTERM', () => stop('SIGTERM'));
  process.on('SIGINT', () => stop('SIGINT'));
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

// Lets the app's key (text) in, and prints the SSH server's key once the server, which
// serve starts once there's a key, takes connections.
async function authorizeKey(text: string) {
  const key = appKey(text);
  if (!key) {
    log("that isn't an app's SSH key");
    process.exitCode = 2;
    return;
  }
  const hostKey = authorize(DATA, key);
  if (!(await listening(SSH_PORT, 20000))) {
    log("the SSH server didn't start: docker logs says why");
    process.exitCode = 1;
    return;
  }
  console.log(hostKey);
}

const [command = 'serve', ...rest] = process.argv.slice(2);
try {
  if (command === 'serve' && rest.length === 0) await serve();
  else if (command === 'connect' && rest.length === 0) connect();
  else if (command === 'setup') await setup(rest.join(' '));
  else if (command === 'authorize') await authorizeKey(rest.join(' '));
  else {
    log('run it as host-server, to serve, host-server connect, or host-server setup "<the app\'s key>"');
    process.exitCode = 2;
  }
} catch (error) {
  if (error instanceof SetupProblem) console.error(error.message);
  else log(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
