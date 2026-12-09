// How late the main process's event loop ran what it had to, in ms, since the last
// reading: on average (mean), for all but the slowest 1% (p99), and at worst (max).
// While it's late, the page waits on every answer it asks for.
export interface EventLoopDelay {
  mean: number;
  p99: number;
  max: number;
}
