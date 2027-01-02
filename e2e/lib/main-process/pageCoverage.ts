// Loaded into the app's main process, ahead of main.ts, when the tests collect coverage (see
// "Coverage" in e2e/CLAUDE.md): AppEnvironment gives it to the app with --require in
// NODE_OPTIONS. V8 writes the main process's coverage on its own, into the folder that
// NODE_V8_COVERAGE names, as the app quits, but not the page's, which runs in a process of its
// own, without Node. So this has the page's recorded too (CoverageRecorder).
import { CoverageRecorder } from './lib/coverageRecorder.ts';
import { MainProcess } from './lib/mainProcess.ts';
import { WindowPage } from './lib/windowPage.ts';

if (MainProcess.isThisProcess()) {
  MainProcess.withElectron(({ app }) => {
    WindowPage.onMade(app, (page) => new CoverageRecorder(page).start());
  });
}
