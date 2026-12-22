import { Refresh } from '@mynaui/icons-react';
import { DIALOG_BUTTONS_SMALL } from '@/components/common/dialog/Dialog';
import { TabStyles } from '@/components/common/lib/tabStyles';
import type { DemoChat } from '../lib/demoChat';

// The line over a demo: what to try (hint), in grey; the two moments it shows (see
// DemoChat), drawn as the app's tabs across a grey track, the one shown white: Watch it
// happen, which plays the chat from your message, and Come back later, which shows it as
// you'd find it after Claude answered while you were away; and Replay, which plays it
// again. Screen readers hear the moments as a group of radio buttons.
interface StoryControlsProps {
  chat: DemoChat;
  hint: string;
}

export function StoryControls({ chat, hint }: StoryControlsProps) {
  const moment = chat.moment();

  function handleWatch() {
    chat.watch();
  }

  function handleLater() {
    chat.comeBackLater();
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="min-w-0 flex-1 text-small text-muted-foreground">{hint}</p>
      <div role="radiogroup" aria-label="Moment to show" className={`${TabStyles.LIST} grid-cols-2`}>
        <button
          type="button"
          role="radio"
          aria-checked={moment === 'watch'}
          data-state={moment === 'watch' ? 'active' : 'inactive'}
          onClick={handleWatch}
          className={`${TabStyles.TAB} px-3 whitespace-nowrap`}
        >
          Watch it happen
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={moment === 'later'}
          data-state={moment === 'later' ? 'active' : 'inactive'}
          onClick={handleLater}
          className={`${TabStyles.TAB} px-3 whitespace-nowrap`}
        >
          Come back later
        </button>
      </div>
      <button type="button" onClick={handleWatch} className={DIALOG_BUTTONS_SMALL.secondary}>
        <Refresh size={12} aria-hidden="true" />
        Replay
      </button>
    </div>
  );
}
