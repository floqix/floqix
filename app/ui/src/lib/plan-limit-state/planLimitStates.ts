// Its imports come by their path, with their extension, so that the main process and the
// tests, which Node runs, can load it as the page does.
import { CreditsLimitState } from './creditsLimitState.ts';
import { NearingLimitState } from './nearingLimitState.ts';
import { NormalLimitState } from './normalLimitState.ts';
import type { PlanLimitState } from './planLimitState.ts';
import { ReachedLimitState } from './reachedLimitState.ts';

// Every state a usage limit of your plan can be in (see PlanLimitState), and the one each
// text names.
export class PlanLimitStates {
  static readonly NORMAL = new NormalLimitState();
  static readonly NEARING = new NearingLimitState();
  static readonly CREDITS = new CreditsLimitState();
  static readonly REACHED = new ReachedLimitState();

  static readonly ALL: PlanLimitState[] = [PlanLimitStates.NORMAL, PlanLimitStates.NEARING, PlanLimitStates.CREDITS, PlanLimitStates.REACHED];

  // The state whose text is text, or Normal when no state's is.
  static of(text: string) {
    return PlanLimitStates.ALL.find((state) => state.text === text) ?? PlanLimitStates.NORMAL;
  }
}
