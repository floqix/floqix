import { useState } from 'react';
import type { TextStep, ThinkingStep } from '@/lib/bridge';
import { BackgroundDemo } from '../../lib/backgroundDemo';
import { DemoSteps } from '../../lib/demoSteps';
import { DemoChat } from '../DemoChat';
import { BackgroundMap } from './components/BackgroundMap';
import { BackgroundPill } from './components/BackgroundPill';

// Option B: the commands go into the agent map, as rows of their own beside the
// subagents, and the agents pill counts both, each with its own mark. A command's line in
// the conversation opens the map too.
export function MapDemo() {
  const run = BackgroundDemo.useBackgroundDemo();
  const [mapOpen, setMapOpen] = useState(false);
  const subagents = DemoSteps.subagents(run);

  function openMap() {
    setMapOpen(true);
  }

  return (
    <DemoChat
      run={run}
      hint="Click the pill, or a command's line in the conversation, then a row in the map. The tests fail after about 14 seconds."
      agentsPill={<BackgroundPill agents={DemoSteps.summary(run)} commands={run.commands} onOpen={openMap} />}
      onOpenCommand={openMap}
    >
      <BackgroundMap open={mapOpen} onOpenChange={setMapOpen} subagent={subagents[0]} commands={run.commands} renderText={renderText} onStop={run.stop} />
    </DemoChat>
  );
}

// A subagent's text, as the conversation draws Claude's: the demo's subagent has none.
function renderText(step: TextStep | ThinkingStep) {
  return <p className="text-reply text-foreground">{step.text}</p>;
}
