// Builds the documentation in dist/ and serves it on this machine, with the rest of the website around
// it, to look at while you write: npm start, or for another port, npm start -- 4001. Node runs it again
// after each change, so reload the page to see one.
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { DocsSite } from './docs-site/docsSite.ts';
import { LocalServer } from './local-server/localServer.ts';

const repository = join(import.meta.dirname, '..', '..', '..');
const dist = join(repository, 'app', 'doc', 'dist');
rmSync(dist, { recursive: true, force: true });
new DocsSite(repository).writeTo(dist);
new LocalServer([dist, join(repository, 'site')]).listen(Number(process.argv[2] ?? 4000));
