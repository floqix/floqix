// npm run coverage: runs the tests as npm test does, with V8's coverage on, and has what
// they ran of the app's own code reported (see "Coverage" in CLAUDE.md, and CoverageReport),
// with this system's badge for docs/development.md (see CoverageBadge).
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { CoverageBadge } from './lib/coverageBadge.ts';
import { CoverageReport } from './lib/coverageReport.ts';

// A failed run leaves no report behind, rather than the last one's.
CoverageReport.delete();

// V8 writes each process's coverage here as it quits: the tests' own, and the app's, its
// page's included (see lib/app/app.ts).
const data = fs.mkdtempSync(path.join(os.tmpdir(), 'floqix-e2e-coverage-'));
try {
  const tests = spawnSync(process.execPath, ['--test', '*.test.ts', 'lib/**/*.test.ts', 'remote-hosts/lib/**/*.test.ts'], {
    cwd: import.meta.dirname,
    stdio: 'inherit',
    env: { ...process.env, NODE_V8_COVERAGE: data },
  });
  // A failed run's coverage would say little, so it gets no report.
  if (tests.status === 0) CoverageBadge.write(CoverageReport.FOLDER, await CoverageReport.make(data));
  else process.exitCode = tests.status ?? 1;
} finally {
  fs.rmSync(data, { recursive: true, force: true });
}
