import type { Screenshot } from './Screenshot.ts';

// The screenshots a test checks (see Screenshots.check), each by the name of its reference
// screenshot, without the system's.
export interface NamedScreenshots {
  [name: string]: Screenshot;
}
