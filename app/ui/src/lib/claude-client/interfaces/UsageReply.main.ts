// claude's answer to get_usage, a request for how much of the account's plan is used, as its
// /usage command shows, with the field the app reads: the plan's limits (rate_limits), each
// with how much of it is used, or null when Anthropic gave claude none, which is read as
// missing.
export interface UsageReply {
  rate_limits?: object;
}
