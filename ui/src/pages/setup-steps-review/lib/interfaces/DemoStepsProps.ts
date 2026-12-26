import type { DemoRun } from '../demoRun.ts';

// What each option of the setup steps review is given to draw its steps: where the demo has
// got to (run), and what Try again and Sign in with your browser do (onRetry, onSignIn).
export interface DemoStepsProps {
  run: DemoRun;
  onRetry: () => void;
  onSignIn: () => void;
}
