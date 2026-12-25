import { useState } from 'react';
import type { DemoArtifact } from './demoArtifact';
import { DemoClock } from './demoClock';

// The artifacts in one of the review's demos, the same in each to start with: a session
// over three days, whose kinds come mixed, as they do in a real one. Its two actions are
// what an order has to cope with: a new artifact, and a preview that Claude changes.
export class DemoArtifacts {
  private static readonly PRICING = 'pricing';
  private static readonly MINUTE = 60_000;

  private static readonly START: DemoArtifact[] = [
    { id: 'c1', kind: 'commit', title: 'Add the plans table', detail: '91bc04e', createdAt: DemoClock.at(3, 10, 12) },
    { id: DemoArtifacts.PRICING, kind: 'preview', title: 'Pricing page, three layouts', detail: 'artifacts/pricing.html', createdAt: DemoClock.at(3, 10, 40) },
    { id: 'c2', kind: 'commit', title: 'Lay out the pricing page', detail: '5d20f7a', createdAt: DemoClock.at(1, 16, 5) },
    { id: 'p1', kind: 'pull_request', title: 'Add a pricing page', detail: '#28 · Open', createdAt: DemoClock.at(1, 16, 21) },
    { id: 'c3', kind: 'commit', title: 'Fix the sign-in redirect', detail: '3f2a9c1', createdAt: DemoClock.at(0, 9, 48) },
    { id: 'c4', kind: 'commit', title: 'Test the redirect after signing in', detail: 'b71e04d', createdAt: DemoClock.at(0, 10, 2) },
    { id: 'v2', kind: 'preview', title: 'Checkout, one page or two steps', detail: 'artifacts/checkout.html', createdAt: DemoClock.at(0, 11, 30) },
    { id: 'p2', kind: 'pull_request', title: 'Fix the sign-in redirect', detail: '#31 · Draft', createdAt: DemoClock.at(0, 13, 15) },
    { id: 'c5', kind: 'commit', title: 'Say why a card was declined', detail: 'e09d3b6', createdAt: DemoClock.at(0, 14, 32) },
  ];

  // The artifacts, the newest first by when each was made, and what the demo's buttons do.
  readonly newestFirst: DemoArtifact[];
  readonly addCommit: () => void;
  readonly editPreview: () => void;

  private constructor(artifacts: DemoArtifact[], set: (update: (current: DemoArtifact[]) => DemoArtifact[]) => void) {
    const next = Math.max(...artifacts.map(({ createdAt, editedAt }) => Math.max(createdAt, editedAt ?? 0))) + 4 * DemoArtifacts.MINUTE;
    this.newestFirst = artifacts.toSorted((a, b) => b.createdAt - a.createdAt);
    this.addCommit = () => {
      const sha = (0xa41c7d0 + artifacts.length * 0x1357).toString(16);
      set((current) => [...current, { id: sha, kind: 'commit', title: 'Round the totals to cents', detail: sha, createdAt: next, arrived: true }]);
    };
    this.editPreview = () => {
      set((current) => current.map((artifact) => (artifact.id === DemoArtifacts.PRICING ? { ...artifact, editedAt: next } : artifact)));
    };
  }

  // The artifacts of the demo that calls it, which draws again as they change.
  static useDemoArtifacts() {
    const [artifacts, setArtifacts] = useState(DemoArtifacts.START);
    return new DemoArtifacts(artifacts, setArtifacts);
  }

  // Artifacts, the newest first, by the day each was made, the newest day first.
  static byDay(newestFirst: DemoArtifact[]) {
    return [...Map.groupBy(newestFirst, ({ createdAt }) => DemoClock.heading(createdAt))].map(([heading, artifacts]) => ({ heading, artifacts }));
  }
}
