// Builds a design review into one HTML file, .artifacts/<Name>.html at the root of the main
// checkout, for Claude to report as a preview (see "Design reviews" in src/pages/CLAUDE.md),
// and prints the file's absolute path. `npm run build-review -- <Name>` runs it, <Name>
// being the name of the review's main file, such as UnreadIndicatorReview, once the checks
// that `npm run build` makes first have passed.
import { ReviewFile } from './lib/review-file/reviewFile.ts';

const name = process.argv[2] ?? '';
const names = ReviewFile.names();
if (!names.includes(name)) {
  console.error(`${name ? `There's no design review named ${name}` : 'Name the design review to build: npm run build-review -- <Name>'}.`);
  console.error(names.length ? `The reviews in src/pages: ${names.join(', ')}.` : 'There are none in src/pages yet.');
  process.exit(1);
}

console.log(await ReviewFile.build(name));
