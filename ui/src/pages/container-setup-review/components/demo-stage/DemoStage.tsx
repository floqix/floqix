import { useEffect, useRef, type ReactNode } from 'react';
import type { SetupCase } from '@/pages/container-setup-review/lib/interfaces/SetupState';
import type { PretendSetup } from '@/pages/container-setup-review/lib/pretendSetup';
import { CasePicker } from './components/CasePicker';
import { OutsideWindows } from './components/outside-windows/OutsideWindows';

// A demo: the bar that picks what it plays (CasePicker), then the app's window (children),
// and beside it, or under it where there's no room, stand-ins for what you'd have open
// outside the app (OutsideWindows), as setting up a container goes back and forth between
// the two. Its setup starts to move once the demo is first seen, so nothing has passed by
// before you get to it. Picking a case plays it from its start (onPlay).
interface DemoStageProps {
  setup: PretendSetup;
  onPlay: (setupCase: SetupCase) => void;
  children: ReactNode;
}

export function DemoStage({ setup, onPlay, children }: DemoStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!stageRef.current) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setup.begin();
      },
      { threshold: 0.4 },
    );
    observer.observe(stageRef.current);
    return () => observer.disconnect();
  }, [setup]);

  return (
    <div ref={stageRef} className="@container flex flex-col gap-3">
      <CasePicker value={setup.state().setupCase} onPlay={onPlay} />
      <div className="grid grid-cols-1 gap-4 @min-[920px]:grid-cols-[minmax(0,1fr)_288px]">
        {children}
        <OutsideWindows setup={setup} />
      </div>
    </div>
  );
}
