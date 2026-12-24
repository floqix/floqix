// A stand-in for claude in the tests, which the processes there run with Node. It prints
// how it was started as a line of JSON, and then answers each line it reads: "exit N"
// ends it with code N, "stderr TEXT" writes TEXT to its errors, "env NAME" says what NAME
// is in its environment, as {"env": value}, and any other line comes back as
// {"echo": line}. When its input ends, it prints {"bye": true} and ends.
import readline from 'node:readline';

function say(message: unknown) {
  process.stdout.write(`${JSON.stringify(message)}\n`);
}

// Ends with code, without the bye that the end of its input brings.
function endWith(code: number) {
  exiting = true;
  process.exitCode = code;
  lines.close();
  process.stdin.destroy();
}

say({ args: process.argv.slice(2), cwd: process.cwd(), nodeOptions: process.env.NODE_OPTIONS ?? null });
const lines = readline.createInterface({ input: process.stdin });
let exiting = false;
lines.on('line', (line) => {
  const [word, ...rest] = line.split(' ');
  const text = rest.join(' ');
  if (word === 'exit') endWith(Number(text));
  else if (word === 'stderr') process.stderr.write(`${text}\n`);
  else if (word === 'env') say({ env: process.env[text] ?? null });
  else say({ echo: line });
});
lines.on('close', () => {
  if (!exiting) say({ bye: true });
});
