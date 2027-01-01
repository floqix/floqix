import fs from 'node:fs';
import path from 'node:path';
import type { MetricsSummary } from 'monocart-coverage-reports';

// This system's coverage badge in docs/development.md, which shields.io draws from badge.json
// (see .github/workflows/e2e.yml): the share of the app's lines of code the tests ran.
export class CoverageBadge {
  // The badge's colour, after how MCR rates the share of lines: under 50%, under 80%, or more.
  private static readonly COLORS = { low: 'red', medium: 'yellow', high: 'brightgreen', unknown: 'lightgrey' };
  // The name of the system the tests ran on, after Node's process.platform, as
  // docs/development.md shows a badge for each.
  private static readonly SYSTEMS = new Map([
    ['win32', 'Windows'],
    ['darwin', 'macOS'],
    ['linux', 'Linux'],
  ]);

  // Writes badge.json in folder, for the share of lines that MCR gives.
  static write(folder: string, { pct, status }: MetricsSummary) {
    const label = `e2e coverage on ${CoverageBadge.SYSTEMS.get(process.platform) ?? process.platform}`;
    const badge = { schemaVersion: 1, label, message: `${Math.floor(Number(pct))}%`, color: CoverageBadge.COLORS[status] };
    fs.writeFileSync(path.join(folder, 'badge.json'), `${JSON.stringify(badge)}\n`);
  }
}
