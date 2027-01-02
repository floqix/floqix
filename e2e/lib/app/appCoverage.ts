import fs from 'node:fs';
import path from 'node:path';
import type { AppProcess } from './app-process/appProcess.ts';
import type { DevTools } from '../dev-tools/devTools.ts';
import { Wait } from '../wait.ts';

// The app's coverage, which the tests collect when coverage.ts runs them, with
// NODE_V8_COVERAGE naming the folder it goes in: V8 writes what the main process ran as
// the app quits, and CoverageRecorder, which the app's main process loads for it, what
// the page ran, when asked, just before the page goes with the window (see "Coverage" in
// e2e/CLAUDE.md).
export class AppCoverage {
  private static readonly FOLDER = process.env.NODE_V8_COVERAGE;
  private static readonly PAGE_COVERAGE = path.join(import.meta.dirname, '..', 'main-process', 'pageCoverage.ts');

  // The files the app's main process loads for it, before main.ts: pageCoverage.ts,
  // while the tests collect coverage, and none otherwise.
  static requires() {
    return AppCoverage.FOLDER ? [AppCoverage.PAGE_COVERAGE] : [];
  }

  // Has page, app's page, save what it has run so far, beside what V8 writes for the main
  // process as the app quits, while the tests collect coverage.
  static async savePage(page: DevTools, app: AppProcess) {
    if (!AppCoverage.FOLDER) return;
    const file = path.join(AppCoverage.FOLDER, `page-${app.pid}.json`);
    await page.evaluate(`savePageCoverage(${JSON.stringify(file)})`);
    await Wait.until("the page's coverage to be saved", async () => fs.existsSync(file), { interval: 100, app });
  }
}
