// What every health check's result on a host has (see HealthCheckResult): why it found what's
// wrong, in words, when something is.
export interface HealthCheckFinding {
  why?: string;
}
