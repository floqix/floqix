import fs from 'node:fs';
import path from 'node:path';
import url from 'node:url';
import type { WindowPage } from './windowPage.ts';

// Records V8's coverage of the window's page, and saves it once the test calls savePageCoverage(file) in
// the page, as App.close() does just before it closes the window (see AppCoverage).
export class CoverageRecorder {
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
  // url a file: URL, as CoverageReport takes only those: the preload's comes as its path.
  private async write(file: string) {
    // As the protocol says Profiler.takePreciseCoverage answers.
    const { result } = (await this.page.send('Profiler.takePreciseCoverage')) as { result: { url: string }[] };
    for (const script of result) if (path.isAbsolute(script.url)) script.url = url.pathToFileURL(script.url).href;
    // Written whole, then renamed, so the test never finds half of it.
    fs.writeFileSync(`${file}.part`, JSON.stringify({ result }));
    fs.renameSync(`${file}.part`, file);
  }
}
