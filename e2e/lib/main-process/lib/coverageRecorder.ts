import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import type { WindowPage } from './windowPage.ts';

// Records V8's coverage of the window's page, and saves it once the test calls savePageCoverage(file) in
// the page, as App.close() does just before it closes the window (see AppCoverage).
export class CoverageRecorder {
  // Where `npm run build` puts the page's bundle, and what the name that each of its files gives itself
  // starts with, before the file's path there (see sourceURL in app/ui/vite.config.ts).
  private static readonly DIST = path.join(import.meta.dirname, '..', '..', '..', '..', 'app', 'ui', 'dist');
  private static readonly BUNDLE = 'blob:floqix/';

  private readonly page: WindowPage;

  constructor(page: WindowPage) {
    this.page = page;
  }

  // Has V8 count each block of code that the page runs, as it does for the main process.
  start() {
    Promise.all([
      this.page.send('Profiler.enable'),
      this.page.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true }),
      this.page.expose('savePageCoverage', this.save),
    ]).catch((error) => console.error(`Couldn't start the page's coverage: ${error}`));
  }

  private readonly save = (file: string) => {
    this.write(file).catch((error) => console.error(`Couldn't save the page's coverage: ${error}`));
  };

  // Writes the page's coverage to file, as V8 writes a process's to NODE_V8_COVERAGE, with each script's
  // url a file: URL, as CoverageReport takes only those.
  private async write(file: string) {
    // As the protocol says Profiler.takePreciseCoverage answers.
    const { result } = (await this.page.send('Profiler.takePreciseCoverage')) as { result: { url: string }[] };
    for (const script of result) script.url = CoverageRecorder.fileUrl(script.url);
    // Written whole, then renamed, so the test never finds half of it.
    fs.writeFileSync(`${file}.part`, JSON.stringify({ result }));
    fs.renameSync(`${file}.part`, file);
  }

  // The file: URL of the script that V8 calls name: the preload by its path, and each of the page's own by
  // the name that it gives itself.
  private static fileUrl(name: string) {
    if (path.isAbsolute(name)) return url.pathToFileURL(name).href;
    if (!name.startsWith(CoverageRecorder.BUNDLE)) return name;
    return url.pathToFileURL(path.join(CoverageRecorder.DIST, name.slice(CoverageRecorder.BUNDLE.length))).href;
  }
}
