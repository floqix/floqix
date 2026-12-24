// npm run coverage: runs the tests as npm test does, with V8's coverage on, and reports
// how much of the app's own code they ran (see "Coverage" in CLAUDE.md). The report goes
// in coverage/, which git ignores: index.html shows each file line by line,
// coverage-summary.md and coverage-details.md are the tables of the whole and of each
// file that GitHub shows in each job's summary, and badge.json is what the README's badge
// for this system shows.
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import { stripTypeScriptTypes } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import MCR from 'monocart-coverage-reports';

const REPOSITORY = path.join(import.meta.dirname, '..');
const UI = path.join(REPOSITORY, 'ui');
const REPORT = path.join(import.meta.dirname, 'coverage');
// The badge's colour, after how MCR rates the share of lines: under 50%, under 80%, or more.
const COLORS = { low: 'red', medium: 'yellow', high: 'brightgreen', unknown: 'lightgrey' };
// The name of the system the tests ran on, after Node's process.platform, for the badge,
// as the README shows a badge for each.
const SYSTEMS: Record<string, string> = { win32: 'Windows', darwin: 'macOS', linux: 'Linux' };

// A failed run leaves no report behind, rather than the last one's.
fs.rmSync(REPORT, { recursive: true, force: true });
// V8 writes each process's coverage here as it quits: the tests' own, and the app's, its
// page's included (see lib/app/app.ts).
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-e2e-coverage-'));
try {
  const tests = spawnSync(process.execPath, ['--test', '*.test.ts', 'lib/**/*.test.ts'], {
    cwd: import.meta.dirname,
    stdio: 'inherit',
    env: { ...process.env, NODE_V8_COVERAGE: data },
  });
  // A failed run's coverage would say little, so it gets no report.
  if (tests.status === 0) await report(data);
  else process.exitCode = tests.status ?? 1;
} finally {
  fs.rmSync(data, { recursive: true, force: true });
}

async function report(data: string) {
  const coverage = MCR({
    name: 'e2e coverage',
    outputDir: REPORT,
    // So each file is named by its path from the repository, such as ui/src/renderer.tsx.
    baseDir: REPOSITORY,
    // Each file's table names it in full, and lists up to 150 characters of the lines the
    // tests didn't run.
    reports: ['v8', 'console-summary', 'markdown-summary', ['markdown-details', { metrics: ['lines', 'functions'], maxCols: 150 }]],
    logging: 'error',
    // What V8 ran of the files in ui/ outside its packages: main.ts and the .main.ts files
    // it imports, in the main process, and the preload and the page's bundle, from dist/.
    entryFilter: (entry) => {
      const file = path.relative(UI, fileURLToPath(entry.url));
      return !file.startsWith('..') && !path.isAbsolute(file) && !file.split(path.sep).includes('node_modules');
    },
    // Of the files the preload and the bundle were built from, the app's own, not the
    // packages bundled with them.
    sourceFilter: (sourcePath) => /^ui\/(main\.ts|preload\.ts|src\/)/.test(sourcePath),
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
  // For this system's badge in the README, which shields.io draws from this file (see
  // .github/workflows/e2e.yml): the share of the app's lines of code the tests ran.
  const { pct, status } = results.summary.lines;
  const label = `e2e coverage on ${SYSTEMS[process.platform] ?? process.platform}`;
  const badge = { schemaVersion: 1, label, message: `${Math.floor(Number(pct))}%`, color: COLORS[status] };
  fs.writeFileSync(path.join(REPORT, 'badge.json'), `${JSON.stringify(badge)}\n`);
}
