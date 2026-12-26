// failed from when a child throws until tryAgain, with what it threw (error).
export interface ErrorBoundaryState {
  failed: boolean;
  error: unknown;
}
