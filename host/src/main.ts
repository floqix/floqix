// The host-server command (see CLAUDE.md, beside src/), which the container has:
//
//   host-server           runs the server, as the container's main program
//   host-server connect   joins its own input and output to the server, for the app,
//                         which runs it through ssh and docker exec -i
//
// The server listens at HOST_SERVER_SOCKET and keeps its records in HOST_SERVER_DATA, when
// they're set, as the tests set them. The container leaves them to the defaults below.
import net from 'node:net';
import { createProcesses } from './processes.ts';
import { listen } from './server.ts';

const SOCKET = process.env.HOST_SERVER_SOCKET || '/tmp/host-server.sock';
const DATA = process.env.HOST_SERVER_DATA || '/var/lib/host-server';

// What the server does goes to its errors, which docker logs shows.
function log(message: string) {
  console.error(`host-server: ${message}`);
}

// Runs the server until it's told to stop, as docker stop does, with SIGTERM. Then it ends
// every process it runs, which records how each ended, before it goes.
async function serve() {
  const processes = createProcesses({ dataDir: DATA, log });
  const server = await listen(SOCKET, processes, log);
  log(`listening at ${SOCKET}, with its records in ${DATA}`);
  let stopping = false;
  const stop = (signal: string) => {
    if (stopping) return;
    stopping = true;
    log(`${signal}: ending every process`);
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

const [command = 'serve', ...rest] = process.argv.slice(2);
if (rest.length > 0 || (command !== 'serve' && command !== 'connect')) {
  log('run it as host-server, to serve, or host-server connect');
  process.exitCode = 2;
} else if (command === 'connect') {
  connect();
} else {
  try {
    await serve();
  } catch (error) {
    log(error instanceof Error ? error.message : String(error));
    process.exit(1);
  }
}
