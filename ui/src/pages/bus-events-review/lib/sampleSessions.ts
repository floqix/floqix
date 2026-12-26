import type { DemoSession } from './interfaces/DemoSession';

// The sessions whose events the demos show, all of them made up.
export class SampleSessions {
  static readonly FLAKY: DemoSession = { process: 'floqix-3fa91c07-tab12-9b1e44', sessionId: '6f0e2a4c-53d1-4b7e-9a40-2c1d7e80b6f3' };
  static readonly DARK: DemoSession = { process: 'floqix-3fa91c07-tab15-02c7d8', sessionId: 'b8c14d7e-0a92-4f35-8d6b-71e0c9a3f254' };
  static readonly EXPORT: DemoSession = { process: 'floqix-3fa91c07-tab9-e4410a', sessionId: '20d7f9b3-c816-4e0a-b5f2-9e64a1d3870c' };
  static readonly NODE: DemoSession = { process: 'floqix-3fa91c07-tab21-5d90ff', sessionId: 'e51a3c68-7b04-49dd-a1c7-0f82b6e4d915' };
  static readonly IMAGE: DemoSession = { process: 'floqix-3fa91c07-tab22-a83b16', sessionId: '94c6e0d2-1f5b-4a78-9e33-d7a05b21c8f6' };
}
