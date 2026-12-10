import type { ReactNode } from 'react';

// Where a demo draws its popup: a grey area, as the window is behind a popup, with the
// popup (children) in the middle of it, 32px from its top.
interface DemoStageProps {
  children: ReactNode;
}

export function DemoStage({ children }: DemoStageProps) {
  return <div className="flex flex-col items-center gap-4 rounded-lg bg-sidebar px-6 py-8">{children}</div>;
}
