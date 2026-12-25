import { useEffect, useState } from 'react';

// Where a demo's update has got to: for a remote host, waiting for you to run the command
// there (command), then for the host to come back once it has (restarting); for a container
// on the local machine, which the app updates itself, asking first (confirm), downloading
// the image (downloading) and recreating the container (recreating); and then up to date
// (done).
export type UpdatePhase = 'command' | 'restarting' | 'confirm' | 'downloading' | 'recreating' | 'done';

// A demo's update, which moves on by itself once it's under way, as the real one would
// once the command had run: the download comes in a fifth at a time, and each other step
// takes a moment.
export class DemoUpdateRun {
  private static readonly STEP_MS = 1100;
  private static readonly DOWNLOAD_STEP_MS = 280;
  private static readonly DOWNLOAD_STEP = 20;

  private readonly phaseNow: UpdatePhase;
  private readonly percentNow: number;
  private readonly setPhase: (phase: UpdatePhase) => void;

  private constructor(phase: UpdatePhase, percent: number, setPhase: (phase: UpdatePhase) => void) {
    this.phaseNow = phase;
    this.percentNow = percent;
    this.setPhase = setPhase;
  }

  // An update that starts at first, which a demo starts again each time its dialog opens
  // (startKey), and that calls onDone once it's done.
  static useDemoUpdateRun(first: UpdatePhase, startKey: number, onDone: () => void) {
    const [phase, setPhase] = useState<UpdatePhase>(first);
    const [percent, setPercent] = useState(0);

    useEffect(() => {
      setPhase(first);
      setPercent(0);
    }, [first, startKey]);

    useEffect(() => {
      if (phase === 'downloading') {
        const timer = setTimeout(() => {
          if (percent + DemoUpdateRun.DOWNLOAD_STEP >= 100) setPhase('recreating');
          else setPercent(percent + DemoUpdateRun.DOWNLOAD_STEP);
        }, DemoUpdateRun.DOWNLOAD_STEP_MS);
        return () => clearTimeout(timer);
      }
      if (phase === 'restarting' || phase === 'recreating') {
        const timer = setTimeout(() => {
          setPhase('done');
          onDone();
        }, DemoUpdateRun.STEP_MS);
        return () => clearTimeout(timer);
      }
      return undefined;
    }, [phase, percent, onDone]);

    return new DemoUpdateRun(phase, percent, setPhase);
  }

  phase() {
    return this.phaseNow;
  }

  percent() {
    return this.percentNow;
  }

  // The command has run on the host, which the demo can't see, so a button says so.
  readonly commandRan = () => this.setPhase('restarting');

  readonly startDownload = () => this.setPhase('downloading');
}
