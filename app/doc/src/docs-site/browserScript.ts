import { execFileSync } from 'node:child_process';
import { join } from 'node:path';

// The script that the pages run in a browser, src/browser/docs.ts with what it imports. Browsers don't
// run TypeScript, so its compiler writes each file as JavaScript.
export class BrowserScript {
  // folder is the documentation's, app/doc/.
  static compileTo(target: string, folder: string) {
    const compiler = join(folder, 'node_modules', 'typescript', 'bin', 'tsc');
    execFileSync(process.execPath, [compiler, '--project', join(folder, 'tsconfig.browser.json'), '--outDir', target], { stdio: 'inherit' });
  }
}
