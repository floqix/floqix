import { useEffect, useState } from 'react';

// Where a demo's pretend update has got to: a newer version found (available), its
// download under way (downloading), downloaded and waiting for a restart (ready), the
// app restarting, the app up to date (current), or a check for a newer version that you
// asked for (checking).
export type UpdateStage = 'available' | 'downloading' | 'ready' | 'restarting' | 'current' | 'checking';

// A pretend update for the design review's demos to go through, so each option can be
// tried from the moment a newer version is found to the restart that installs it.
// Nothing is checked, downloaded or installed: each step only waits. Each demo has its
// own, through useUpdateSimulation, which starts with 1.2.0 found while 1.1.0 runs.
export class UpdateSimulation {
  // The version the app runs, and the newer one it finds.
  static readonly INSTALLED = '1.1.0';
  static readonly LATEST = '1.2.0';

  // How long each pretend step takes, in ms, and how often the download's progress moves.
  private static readonly DOWNLOAD_MS = 3600;
  private static readonly TICK_MS = 60;
  private static readonly RESTART_MS = 1500;
  private static readonly CHECK_MS = 1200;
  // How long a check that found nothing newer says so.
  private static readonly UP_TO_DATE_MS = 2500;

  // The update's stage; how far its download has got (progress, from 0 to 100); the
  // version the app runs, which is the new one once it has restarted; whether a check
  // just found nothing newer (upToDate); and what moves it on: download, restart, check,
  // and startOver, which goes back to the moment 1.2.0 was found.
  static useUpdateSimulation() {
    const [stage, setStage] = useState<UpdateStage>('available');
    const [progress, setProgress] = useState(0);
    const [version, setVersion] = useState(UpdateSimulation.INSTALLED);
    const [upToDate, setUpToDate] = useState(false);

    // Each step that takes time moves on by itself once it's done.
    useEffect(() => {
      if (stage === 'downloading') {
        const started = performance.now();
        const timer = window.setInterval(() => {
          const done = Math.min(100, ((performance.now() - started) / UpdateSimulation.DOWNLOAD_MS) * 100);
          setProgress(done);
          if (done === 100) setStage('ready');
        }, UpdateSimulation.TICK_MS);
        return () => window.clearInterval(timer);
      }
      if (stage === 'restarting') {
        const timer = window.setTimeout(() => {
          setVersion(UpdateSimulation.LATEST);
          setStage('current');
        }, UpdateSimulation.RESTART_MS);
        return () => window.clearTimeout(timer);
      }
      if (stage === 'checking') {
        const timer = window.setTimeout(() => {
          if (version === UpdateSimulation.LATEST) {
            setStage('current');
            setUpToDate(true);
          } else {
            setStage('available');
          }
        }, UpdateSimulation.CHECK_MS);
        return () => window.clearTimeout(timer);
      }
      return undefined;
    }, [stage, version]);

    useEffect(() => {
      if (!upToDate) return undefined;
      const timer = window.setTimeout(() => setUpToDate(false), UpdateSimulation.UP_TO_DATE_MS);
      return () => window.clearTimeout(timer);
    }, [upToDate]);

    function download() {
      setProgress(0);
      setStage('downloading');
    }

    function restart() {
      setStage('restarting');
    }

    function check() {
      setUpToDate(false);
      setStage('checking');
    }

    function startOver() {
      setVersion(UpdateSimulation.INSTALLED);
      setProgress(0);
      setUpToDate(false);
      setStage('available');
    }

    return { stage, progress, version, upToDate, download, restart, check, startOver };
  }
}
