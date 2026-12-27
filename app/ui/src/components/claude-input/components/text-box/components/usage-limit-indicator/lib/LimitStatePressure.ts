// How pressing each state a limit of your plan can be in is (see PlanLimit), as a number,
// the most pressing highest: reached, then reached with usage credits paying, then near,
// then none.
export interface LimitStatePressure {
  reached: number;
  credits: number;
  nearing: number;
  normal: number;
}
