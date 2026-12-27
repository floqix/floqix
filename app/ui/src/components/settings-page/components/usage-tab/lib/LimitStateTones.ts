import type { MeterTone } from '../../../../common/MeterBar.tsx';

// The colour of a plan limit's bar on Settings' Usage tab in each of the limit's states (see
// PlanLimit and LimitRow): while there's room (normal), once Claude Code warns of it
// (nearing), once usage credits pay past it (credits), and once it's reached.
export interface LimitStateTones {
  normal: MeterTone;
  nearing: MeterTone;
  credits: MeterTone;
  reached: MeterTone;
}
