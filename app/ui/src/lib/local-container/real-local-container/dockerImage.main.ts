// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: an image in a registry, by its name and its tag, which the local machine's Docker
// downloads. It's asked over Docker's API, which says how much of each layer has come (see
// PullLine), as docker pull does only in a terminal. docker system dial-stdio joins the app to
// the API, over its stdin and stdout, wherever the docker command itself finds it, which
// differs from one system to another, such as Docker Desktop's pipe on Windows, so the app
// needn't know.
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import http from 'node:http';
import { Duplex } from 'node:stream';
import { text } from 'node:stream/consumers';
import { JsonLines } from '../../jsonLines.main.ts';
import type { PullLine } from '../interfaces/PullLine.main.ts';

export class DockerImage {
  private readonly name: string;
  private readonly tag: string;

  constructor(name: string, tag: string) {
    this.name = name;
    this.tag = tag;
  }

  // Downloads the image, handing onLine each line Docker says of it, and resolves once it has
  // come, or rejects with why it hasn't: what Docker or the docker command said, or an error
  // with the code ENOENT when the local machine has no docker. signal ends it, and Docker
  // keeps the layers that came whole.
  async download(onLine: (line: PullLine) => void, signal: AbortSignal) {
    const docker = spawn('docker', ['system', 'dial-stdio'], { windowsHide: true, signal });
    await once(docker, 'spawn');
    // Being ended by signal is an error of docker's too, which its output closing says.
    docker.on('error', () => {});
    const errors = text(docker.stderr).catch(() => '');
    try {
      await this.downloadOver(Duplex.from({ readable: docker.stdout, writable: docker.stdin }), onLine);
    } catch (error) {
      docker.kill();
      // An error with a code is the connection's own, which docker says the reason for, as
      // when Docker isn't running.
      const said = error instanceof Error && 'code' in error ? (await errors).trim() : '';
      throw said ? new Error(said) : error;
    } finally {
      docker.kill();
    }
  }

  // Downloads the image, as download does, from the Docker whose API is at the other end of
  // connection, which the tests give it. What keeps the image from coming, Docker says in
  // place of its response, or partway through it.
  async downloadOver(connection: Duplex, onLine: (line: PullLine) => void) {
    const response = await DockerImage.ask(connection, `/images/create?fromImage=${encodeURIComponent(this.name)}&tag=${encodeURIComponent(this.tag)}`);
    if (response.statusCode !== 200) throw new Error(DockerImage.refusalIn(await text(response)));
    response.setEncoding('utf8');
    const lines = new JsonLines<PullLine>();
    for await (const chunk of response) {
      for (const line of lines.read(String(chunk))) {
        if (line.error) throw new Error(line.error);
        onLine(line);
      }
    }
  }

  // The response to a POST to path, over connection, once it starts to come.
  private static ask(connection: Duplex, path: string) {
    const answered = Promise.withResolvers<http.IncomingMessage>();
    const request = http.request({ method: 'POST', path, headers: { Host: 'docker' }, createConnection: () => connection }, answered.resolve);
    request.on('error', answered.reject);
    request.end();
    return answered.promise;
  }

  // What Docker said of a download it refused, in the JSON it answers with (body).
  private static refusalIn(body: string) {
    // Docker's own answer, which has a message, but which is checked as it's read.
    const [refusal] = new JsonLines<{ message?: string }>().read(`${body}\n`);
    return refusal?.message ?? body.trim();
  }
}
