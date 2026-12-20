import { Copy, ExternalLink, Message } from '@mynaui/icons-react';
import { IconButton } from '@/components/common/IconButton';

// The buttons at the end of a row in the side panel, which show while you point at the
// row (a group named artifact) or reach one with the keyboard: show where it was made in
// the conversation, when the row offers that (onShowInChat); copy what names it
// (copyLabel, such as "Copy hash"); and open it on GitHub. In the demos, copying and
// opening only say what they'd do.
//
// Its look: the app's quiet 24px icon buttons with 14px icons, fading in over 150ms.
interface RowActionsProps {
  copyLabel: string;
  onShowInChat?: () => void;
}

export function RowActions({ copyLabel, onShowInChat }: RowActionsProps) {
  function handleShowInChat() {
    onShowInChat?.();
  }

  function handleCopy() {}

  function handleOpen() {}

  return (
    <div className="flex shrink-0 items-center opacity-0 transition-opacity duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover/artifact:opacity-100 focus-within:opacity-100 motion-reduce:transition-none">
      {onShowInChat ? (
        <IconButton label="Show in chat" tooltip="Show in chat" onClick={handleShowInChat}>
          <Message size={14} aria-hidden="true" />
        </IconButton>
      ) : null}
      <IconButton label={copyLabel} tooltip={copyLabel} onClick={handleCopy}>
        <Copy size={14} aria-hidden="true" />
      </IconButton>
      <IconButton label="Open on GitHub" tooltip="Open on GitHub" onClick={handleOpen}>
        <ExternalLink size={14} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
