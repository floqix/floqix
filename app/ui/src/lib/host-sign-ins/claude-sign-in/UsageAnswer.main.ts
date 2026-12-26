// A line claude prints when it's asked how much of the account's plan is used (see
// SignInVerification), with the fields read of it: its answer (type 'control_response'), with
// the plan's limits when Anthropic gave them (rate_limits), or null.
export interface UsageAnswer {
  type?: string;
  response?: { response?: { rate_limits?: object | null } };
}
