import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import MCR from 'monocart-coverage-reports';

// The report of how much of the app's own code the tests ran, which MCR makes from V8's
// coverage (see "Coverage" in CLAUDE.md), in coverage/, which git ignores: index.html shows
// each file line by line, and coverage-summary.md and coverage-details.md are the tables of
// the whole and of each file that GitHub shows in each job's summary.
export class CoverageReport {
  static readonly FOLDER = path.join(import.meta.dirname, '..', 'coverage');
  private static readonly REPOSITORY = path.join(import.meta.dirname, '..', '..');
  private static readonly UI = path.join(CoverageReport.REPOSITORY, 'app', 'ui');

  // Deletes the last run's report, with its badge.
  static delete() {
    fs.rmSync(CoverageReport.FOLDER, { recursive: true, force: true });
  }

  // Makes the report from what V8 wrote in the folder data, and resolves with the share of
  // the app's lines of code the tests ran, as MCR sums it up.
  static async make(data: string) {
    const coverage = MCR({
      name: 'e2e coverage',
      outputDir: CoverageReport.FOLDER,
      // So each file is named by its path from the repository, such as app/ui/src/renderer.tsx.
      baseDir: CoverageReport.REPOSITORY,
      // Each file's table names it in full, and lists up to 150 characters of the lines the
      // tests didn't run.
      reports: ['v8', 'console-summary', 'markdown-summary', ['markdown-details', { metrics: ['lines', 'functions'], maxCols: 150 }]],
      logging: 'error',
      // What V8 ran of the files in app/ui/ outside its packages: main.ts and the .main.ts
      // files it imports, in the main process, and the preload and the page's bundle, from
      // dist/.
      entryFilter: (entry) => {
        const file = path.relative(CoverageReport.UI, fileURLToPath(entry.url));
        return !file.startsWith('..') && !path.isAbsolute(file) && !file.split(path.sep).includes('node_modules');
      },
      // Of the files the preload and the bundle were built from, the app's own, not the
      // packages bundled with them.
      sourceFilter: (sourcePath) => /^app\/ui\/(main\.ts|preload\.ts|src\/)/.test(sourcePath),
      // A source map names each file relative to the one it maps, such as
      // ../../src/renderer.tsx for dist/assets/index-<hash>.js, which MCR would take as
      // relative to the folder it runs in.
      sourcePath: (sourcePath, { url, distFile }) => {
        const relative = typeof url === 'string' && !/^[a-z][a-z\d+.-]*:/i.test(url) && !path.posix.isAbsolute(url);
        return distFile && relative ? path.posix.join(path.posix.dirname(distFile), url) : sourcePath;
      },
      // Node runs the main process's TypeScript with its types stripped, with blanks in
      // their place, which keeps each line and column where it was (see "How the TypeScript
      // runs" in ui's run-floqix skill), so V8's coverage fits the file as Node ran it,
      // which MCR can read.
      onEntry: (entry) => {
        if (entry.url.endsWith('.ts') && entry.source) entry.source = stripTypeScriptTypes(entry.source);
      },
    });
    await coverage.addFromDir(data);
    const results = await coverage.generate();
    if (!results) throw new Error('The tests ran none of the app, so there is no coverage to report.');
    return results.summary.lines;
  }
}
