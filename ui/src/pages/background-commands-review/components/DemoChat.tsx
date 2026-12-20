import { useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { AgentMap } from '@/components/claude-input/components/agent-map/AgentMap';
import { AgentStep } from '@/components/claude-input/components/agent-step/AgentStep';
import { StepRow } from '@/components/claude-input/components/message-list/components/step-run/components/step-row/StepRow';
import { AgentsPill } from '@/components/claude-input/components/text-box/components/AgentsPill';
import { ContextMeter } from '@/components/claude-input/components/text-box/components/context-meter/ContextMeter';
import { PermissionModePicker } from '@/components/claude-input/components/text-box/components/permission-mode-picker/PermissionModePicker';
import { SendButton } from '@/components/claude-input/components/text-box/components/SendButton';
import { Subagents } from '@/components/claude-input/subagents';
import { AddButton } from '@/components/common/AddButton';
import type { PermissionMode, TextStep, ThinkingStep } from '@/lib/bridge';
import { DemoSteps } from '../lib/demoSteps';
import type { DemoRun } from '../lib/interfaces/DemoRun';
import { CommandLine } from './CommandLine';
import { DemoBar } from './DemoBar';
import { EndNotice } from './EndNotice';

// How full the demo conversation's context window is.
const CONTEXT = { used: 46_200, window: 200_000 };

// The end of a chat, as every option's demo draws it, under the line that says what to
// try (hint) with Start over: Claude's last answer, in which it started the dev server
// and the tests in the background and a subagent that checks the recipe API, drawn with
// the chat's own steps (StepRow and AgentStep) and, under each command's step, the line
// that says how it's doing (CommandLine); then the text box, with its row of tools, where
// the agents pill opens the chat's real agent map.
//
// The option adds its own parts: its indicator after the agents pill (pill), or in its
// place (agentsPill), anything just above the text box (aboveBox), a panel at the chat's
// right (side), and the popups it opens (children). A command's line opens what the
// option opens for it (onOpenCommand), where it has something.
interface DemoChatProps {
  run: DemoRun;
  hint: string;
  pill?: ReactNode;
  agentsPill?: ReactNode;
  aboveBox?: ReactNode;
  side?: ReactNode;
  onOpenCommand?: (id: string) => void;
  children?: ReactNode;
}

export function DemoChat({ run, hint, pill, agentsPill, aboveBox, side, onOpenCommand, children }: DemoChatProps) {
  const [mapOpen, setMapOpen] = useState(false);
  // The conversation keeps to its end as it grows while you're at its end, as the chat's
  // does: scrolling up more than a line stops that, and scrolling back down starts it.
  const conversationRef = useRef<HTMLDivElement | null>(null);
  const atEnd = useRef(true);

  useLayoutEffect(() => {
    const element = conversationRef.current;
    if (element && atEnd.current) element.scrollTop = element.scrollHeight;
  }, [run.at]);

  function handleScroll() {
    const element = conversationRef.current;
    if (element) atEnd.current = element.scrollHeight - element.scrollTop - element.clientHeight < 24;
  }
  const [mode, setMode] = useState<PermissionMode>('manual');
  const subagents = DemoSteps.subagents(run);
  const ours = run.commands.filter((command) => !command.startedBy);

  function openAgents() {
    setMapOpen(true);
  }

  function ignore() {}

  return (
    <div className="flex flex-col gap-3">
      <DemoBar hint={hint} onStartOver={run.startOver} />
      <div className="flex h-[480px] overflow-hidden rounded-[10px] border border-border bg-background">
        <div className="flex min-w-0 flex-1 flex-col">
          <div
            ref={conversationRef}
            onScroll={handleScroll}
            className="min-h-0 flex-1 overflow-y-auto px-6 pt-6 [scrollbar-color:var(--color-scrollbar)_transparent] [scrollbar-width:thin]"
          >
            <div className="mx-auto flex max-w-[640px] flex-col gap-3 pb-4">
              <p className="text-reply text-foreground">
                I'll start the dev server and the test suite in the background, and have an agent check the recipe API meanwhile.
              </p>
              <div className="flex flex-col">
                {ours.map((command) => (
                  <div key={command.id} className="flex min-w-0 flex-col">
                    <StepRow step={DemoSteps.commandStep(command)} />
                    <CommandLine command={command} onOpen={onOpenCommand ? () => onOpenCommand(command.id) : undefined} />
                  </div>
                ))}
              </div>
              <AgentStep step={DemoSteps.agentCall(run)} steps={[]} renderText={renderText} />
              <p className="text-reply text-foreground">
                The dev server and the tests are running in the background, and the agent is checking the API. I'll pick up their results as they come in.
              </p>
              <EndNotice run={run} />
            </div>
          </div>
          <div className="px-6 pb-5">
            <div className="mx-auto flex max-w-[640px] flex-col gap-2">
              {aboveBox}
              <div className="rounded-2xl border bg-card">
                <p className="mx-3 mt-3 px-4 py-2 text-prompt text-muted-foreground select-none">Message the agent</p>
                <div className="flex items-center gap-1.5 px-3 pb-3">
                  <div role="group" aria-label="Message tools" className="flex min-w-0 flex-1 items-center gap-0.5">
                    <AddButton title="Add files or skills" />
                    <ContextMeter context={CONTEXT} />
                    {agentsPill ?? <AgentsPill agents={Subagents.summary(subagents)} onOpen={openAgents} />}
                    {pill}
                    <p className="flex h-7 min-w-0 shrink items-center gap-1 px-2 text-control whitespace-nowrap text-muted-foreground select-none">
                      <span className="min-w-0 truncate">
                        Opus 5.5<span className="ml-1 text-passive">High</span>
                      </span>
                    </p>
                  </div>
                  <PermissionModePicker mode={mode} onChange={setMode} />
                  <SendButton disabled onStop={ignore} />
                </div>
              </div>
            </div>
          </div>
        </div>
        {side}
      </div>
      <AgentMap
        open={mapOpen}
        onOpenChange={setMapOpen}
        subagents={subagents}
        session={{ title: 'Get the recipe page working again', working: false, context: CONTEXT }}
        runId={null}
        renderText={renderText}
      />
      {children}
    </div>
  );
}

// A subagent's text, as the conversation draws Claude's: the demo's subagent has none.
function renderText(step: TextStep | ThinkingStep) {
  return <p className="text-reply text-foreground">{step.text}</p>;
}
