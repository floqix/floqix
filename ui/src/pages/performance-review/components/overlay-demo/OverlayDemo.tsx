import { useState } from 'react';
import { Checkbox } from '@/components/common/Checkbox';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { TypingSimulation } from '@/pages/performance-review/lib/typingSimulation';
import { LiveOverlay } from './components/LiveOverlay';
import { MiniChat } from './components/MiniChat';

// Option E, a live overlay: a small panel over the chat, in its corner, that times each
// key you type (see LiveOverlay), from the keys the demo makes up as you type in its chat
// (see TypingSimulation). Over the chat, a bar has Another chat is working, which slows
// some keys as the other chat in the sample figures did, and Show the overlay, once its ✕
// has closed it.
//
// Its look: the bar on the sidebar's grey with 8px corners, 16px in, its text in 13px and
// 12px; the chat 12px under it.
export function OverlayDemo() {
  const simulation = TypingSimulation.useTypingSimulation();
  const [shown, setShown] = useState(true);

  function handleWorkingChange(checked: boolean | 'indeterminate') {
    simulation.setOtherChatWorking(checked === true);
  }

  function handleShow() {
    setShown(true);
  }

  function handleClose() {
    setShown(false);
  }

  function handleKey() {
    simulation.press();
  }

  const recent = simulation.recent();

  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-11 flex-wrap items-center gap-x-5 gap-y-2 rounded-md bg-sidebar px-4 py-2">
        <label className="inline-flex cursor-pointer items-center gap-2 text-control text-foreground">
          <Checkbox checked={simulation.otherChatWorking()} onCheckedChange={handleWorkingChange} />
          Another chat is working
        </label>
        <p className="min-w-0 flex-1 text-small text-muted-foreground">Type in the box: the overlay times each key as you press it.</p>
        {!shown && (
          <button type="button" onClick={handleShow} className={DIALOG_BUTTONS_SMALL.secondary}>
            Show the overlay
          </button>
        )}
      </div>
      <MiniChat
        onKey={handleKey}
        overlay={
          shown ? (
            <LiveOverlay
              latest={recent.at(-1)}
              recent={recent}
              shown={TypingSimulation.SHOWN}
              keys={simulation.count()}
              slowest={simulation.slowestOneIn20()}
              onClose={handleClose}
            />
          ) : undefined
        }
      />
    </div>
  );
}
