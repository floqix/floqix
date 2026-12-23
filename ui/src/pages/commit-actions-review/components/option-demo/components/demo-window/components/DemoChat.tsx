import { Edit, Terminal } from '@mynaui/icons-react';

// The steps Claude took last in the sample session, each on its line: its verb and what
// it acted on.
const STEPS = [
  { id: 'view', verb: 'Edited', target: 'CommitView.tsx' },
  { id: 'row', verb: 'Edited', target: 'CommitRow.tsx' },
  { id: 'test', verb: 'Ran', target: 'npm test' },
  { id: 'commit', verb: 'Ran', target: 'git commit -F message.txt' },
  { id: 'push', verb: 'Ran', target: 'git push' },
];

// The end of the sample session's conversation, at the side panel's left, as the chat
// draws it, so each demo shows the panel where it sits: your message in its grey bubble at
// the right, the steps Claude took on lines of their own in the chat's grey, Claude's
// reply, and the text box under it all, which takes no typing here.
//
// Its look: 20px in, starting under the side panel's button, 12px between its parts, and
// the text box 12px above the chat's bottom edge, as in the app.
export function DemoChat() {
  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col justify-end gap-3 overflow-hidden px-5 pt-11 pb-4">
        <div className="flex justify-end">
          <p className="max-w-[78%] rounded-[10px] bg-secondary px-3 py-2.5 text-reply text-foreground">
            When I click a commit, it should open in the panel with its whole message.
          </p>
        </div>
        <div className="flex flex-col">
          {STEPS.map((step) => {
            const Icon = step.verb === 'Ran' ? Terminal : Edit;
            return (
              <div key={step.id} className="flex min-w-0 items-center gap-2 py-0.5 select-none">
                <Icon size={12} stroke={2} aria-hidden="true" className="shrink-0 text-chat-muted" />
                <span className="shrink-0 text-small text-chat-muted">{step.verb}</span>
                <span className="min-w-0 truncate text-small text-step-target">{step.target}</span>
              </div>
            );
          })}
        </div>
        <p className="text-reply text-foreground">A click on a commit now opens it in a view of its own, with its whole message as git keeps it.</p>
      </div>
      <div className="shrink-0 px-4 pb-3">
        <div className="rounded-[12px] border border-border bg-card px-3.5 py-3 text-prompt text-chat-muted select-none">Message the agent</div>
      </div>
    </>
  );
}
