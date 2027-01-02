// The claude that's installed in the home folder of a scene where you roll a session back, as a
// program of its own. The app asks it which files a rollback would restore, and it names those that
// its arguments name, each in the folder that it runs in. It's an entry point: Node runs this file,
// and nothing imports it.
import path from 'node:path';
import { createInterface } from 'node:readline';

class RewindingClaude {
  private readonly files: string[];

  constructor(files: string[]) {
    this.files = files.map((file) => path.resolve(file));
  }

  // Answers each request that comes in, one a line, until no more do.
  async run() {
    for await (const line of createInterface({ input: process.stdin })) {
      const { type, request_id: id, request } = JSON.parse(line);
      if (type === 'control_request') this.answer(id, request.subtype);
    }
  }

  // Answers the request with the ID id. It knows only the one to restore files.
  private answer(id: string, request: string) {
    const answer = request === 'rewind_files' ? { subtype: 'success', response: { canRewind: true, filesChanged: this.files } } : { subtype: 'error', error: `There's no answer to ${request} here.` };
    console.log(JSON.stringify({ type: 'control_response', response: { request_id: id, ...answer } }));
  }
}

await new RewindingClaude(process.argv.slice(2)).run();
