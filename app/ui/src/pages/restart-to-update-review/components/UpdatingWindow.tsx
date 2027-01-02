import { Spinner } from '@mynaui/icons-react';
import { LoopAnimation } from '@/lib/loopAnimation';
import { DemoVersions } from '../lib/demoVersions';
import { SmallWindow } from './SmallWindow';

// The small window while the new version is installed.
export function UpdatingWindow() {
  const spin = LoopAnimation.useSpin<SVGSVGElement>();

  return (
    <SmallWindow title={`Installing Floqix ${DemoVersions.NEW}`} text="Floqix opens again by itself, usually within 30 seconds.">
      <Spinner ref={spin} size={18} viewBox="1.2 1.2 21.6 21.6" stroke={1.5} aria-hidden="true" className="shrink-0 text-foreground" />
    </SmallWindow>
  );
}
