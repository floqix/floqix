import { useState } from 'react';
import type { ComponentType } from 'react';
import type { SessionName } from '@/pages/session-hardware-review/lib/session-simulation/sessionScripts';
import type { SessionSimulation } from '@/pages/session-hardware-review/lib/session-simulation/sessionSimulation';
import { ChatWithPanel } from './chat-with-panel/ChatWithPanel';
import { DemoBar } from './DemoBar';

// An option working: the line over it, with what to try (hint), which simulated session it
// shows and the panel's width (see DemoBar), over a chat with its side panel open on the
// Performance tab, which the option draws (Tab), from the session as it goes on (see
// SessionSimulation). It starts with three agents at work, at the 500 px the panel starts
// at; another session starts the tab afresh.
interface HardwareDemoProps {
  hint: string;
  Tab: ComponentType<{ simulation: SessionSimulation }>;
}

export function HardwareDemo({ hint, Tab }: HardwareDemoProps) {
  const [session, setSession] = useState<SessionName>('busy');
  const [width, setWidth] = useState(500);

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint={hint} session={session} onSessionChange={setSession} width={width} onWidthChange={setWidth} />
      <ChatWithPanel key={session} session={session} width={width} Tab={Tab} />
    </div>
  );
}
