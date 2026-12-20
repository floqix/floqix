import { GitCommit } from '@mynaui/icons-react';

// What the side panel says before Claude has made anything in the chat: what will show
// there, in the middle of the panel.
//
// Its look: a 20px commit icon in light grey over 13px grey text, centred, at most 300px
// wide.
export function PanelEmpty() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-2 px-8 pb-16 text-center">
      <GitCommit size={20} aria-hidden="true" className="text-passive" />
      <p className="max-w-[300px] text-control text-muted-foreground">
        The commits Claude makes and the pull requests it opens in this chat show here.
      </p>
    </div>
  );
}
