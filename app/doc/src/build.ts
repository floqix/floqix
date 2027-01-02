// Builds the documentation into a copy of the website's files, as website.yml does when it publishes
// the website: node src/build.ts <copy of the website>. See app/doc/CLAUDE.md.
import { join } from 'node:path';
import { DocsSite } from './docs-site/docsSite.ts';

const website = process.argv[2];
if (!website) {
  console.error('Usage: node src/build.ts <copy of the website>');
  process.exit(2);
}
new DocsSite(join(import.meta.dirname, '..', '..', '..')).writeTo(website);
console.log(`Built the documentation in ${join(website, 'docs')}.`);
