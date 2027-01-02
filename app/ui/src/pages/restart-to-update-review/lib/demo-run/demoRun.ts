import { ChangeNotifier } from '@/lib/changeNotifier';
import type { DemoScene } from '../interfaces/DemoScene';
import type { DemoSetup } from '../interfaces/DemoSetup';
import type { UpdatePlan } from '../update-plan/updatePlan';

// A demo as it plays: what an option (plan) has on screen with what you picked over the demo (setup),
// from Floqix with the new version ready to install, and once you select Restart to update, scene after
// scene at real speed, to the one it ends on.
export class DemoRun {
  readonly plan: UpdatePlan;
  readonly setup: DemoSetup;
  private readonly changes = new ChangeNotifier();
  private current: DemoScene;
  private upcoming: DemoScene[] = [];
  // When you selected Restart to update, and when the scene on screen came, as performance.now() times,
  // which the system setting its clock leaves alone.
  private startedAt?: number;
  private shownAt = 0;
  private timer?: number;
  private used = false;
  private openedByHand = false;

  constructor(plan: UpdatePlan, setup: DemoSetup) {
    this.plan = plan;
    this.setup = setup;
    this.current = plan.ready;
  }

  // Has the component that calls it drawn again after each scene of run.
  static useChanges(run: DemoRun) {
    ChangeNotifier.useChanges(run.changes);
  }

  scene() {
    return this.current;
  }

  // Whether Floqix has been told to restart.
  hasStarted() {
    return this.startedAt !== undefined;
  }

  // Whether the scene on screen goes by itself.
  isPlaying() {
    return this.current.lasts !== undefined;
  }

  // Whether you've used the demo, so what comes may take the focus, which it doesn't as the review
  // opens.
  hasBeenUsed() {
    return this.used;
  }

  // Whether you opened Floqix yourself after an install that failed, so its window takes the focus.
  wasOpenedByHand() {
    return this.openedByHand;
  }

  // How many seconds the scenes take in all.
  seconds() {
    return this.plan.scenes(this.setup).reduce((sum, { lasts = 0 }) => sum + lasts, 0);
  }

  // How many seconds have gone by since Restart to update, which stop at the scene it ends on.
  elapsed() {
    if (this.startedAt === undefined) return 0;
    return this.isPlaying() ? Math.min((performance.now() - this.startedAt) / 1000, this.seconds()) : this.seconds();
  }

  // How much of the scene on screen has gone by, from 0 to 1.
  sceneProgress() {
    const { lasts } = this.current;
    return lasts ? Math.min((performance.now() - this.shownAt) / 1000 / lasts, 1) : 1;
  }

  // Plays what comes of Restart to update.
  start() {
    this.used = true;
    this.startedAt = performance.now();
    this.upcoming = this.plan.scenes(this.setup);
    this.showNext();
  }

  // Goes straight to the scene it ends on.
  skip() {
    const last = this.upcoming.at(-1);
    this.upcoming = [];
    if (last) this.show(last);
  }

  // Opens Floqix, as you do from its icon after an install that failed and left it closed.
  openFloqix() {
    this.openedByHand = true;
    this.show(this.plan.failed);
  }

  // Goes back to before Restart to update.
  reset() {
    this.startedAt = undefined;
    this.openedByHand = false;
    this.upcoming = [];
    this.show(this.plan.ready);
  }

  // Ends what's under way, once the demo is done with it.
  stop() {
    window.clearTimeout(this.timer);
  }

  private showNext() {
    const [next, ...rest] = this.upcoming;
    if (!next) return;
    this.upcoming = rest;
    this.show(next);
  }

  private show(scene: DemoScene) {
    this.stop();
    this.current = scene;
    this.shownAt = performance.now();
    if (scene.lasts !== undefined) this.timer = window.setTimeout(() => this.showNext(), scene.lasts * 1000);
    this.changes.notify();
  }
}
