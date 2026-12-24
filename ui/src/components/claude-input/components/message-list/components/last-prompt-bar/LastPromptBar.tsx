import { useMemo, useSyncExternalStore } from 'react';
import type { MouseEvent, WheelEvent } from 'react';
import { ArrowDown, ArrowUp } from '@mynaui/icons-react';
import type { PromptNavigation } from '@/components/claude-input/components/message-list/lib/prompt-navigation/promptNavigation';
import { IconButton } from '@/components/common/IconButton';
import type { ChatMessage } from '@/lib/bridge';
import { RollingPrompt } from './components/RollingPrompt';

// The most of a message the bar holds, in characters: more than the line ever has room
// for, and enough for its tooltip, as a message can be a long log you pasted.
const TEXT_LIMIT = 600;

// The strip over the conversation, which keeps your last message in view: the closest one
// that has scrolled out of view above, on one line, a button that takes you to it. As you
// get there, the one before it takes its place, rolling in (RollingPrompt). After it comes
// which of your messages it is, such as "5 of 6", once you've sent more than one, then an
// arrow that goes to it too, and one to the next message, or after the last, to the end of
// the conversation. navigation says which messages those are and takes you to them.
//
// An arrow is greyed out while it has nowhere to go, and while neither has, as when all of
// a short conversation is in view, the strip is empty. Pressing anything in it leaves the
// cursor in the text box, so you can look back as you write, and the wheel over it scrolls
// the conversation, as a click leaves the pointer on it.
//
// Its look: 44px tall, in the conversation's column. The message in 13px, in the chat's
// grey, cut short with an ellipsis, all of it in its tooltip; on hover or keyboard focus it
// turns near-black over 200ms, on a 4% fill that shows at once, 28px tall with 8px corners
// and reaching 8px past the text, and 7% while pressed. The count in 12px, in the same grey
// with even-width digits, 8px before the arrows, two quiet icon buttons (IconButton) 2px
// apart, with 14px icons.
//
// messages are the conversation's.
interface LastPromptBarProps {
  navigation: PromptNavigation;
  messages: ChatMessage[];
}

export function LastPromptBar({ navigation, messages }: LastPromptBarProps) {
  const previous = useSyncExternalStore(navigation.subscribe, navigation.getPrevious);
  const furtherDown = useSyncExternalStore(navigation.subscribe, navigation.getFurtherDown);
  const prompts = useMemo(() => promptTexts(messages), [messages]);
  // There's none either once a rollback takes it away, until the conversation is measured
  // again.
  const text = previous === -1 ? undefined : prompts[previous];
  const nextLabel = furtherDown === 'end' ? 'Go to the end' : 'Next message';

  // Keeps the cursor in the text box.
  function handleMouseDown(event: MouseEvent<HTMLElement>) {
    if (event.button === 0) event.preventDefault();
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    navigation.scrollBy(event.deltaY);
  }

  function handlePrevious() {
    navigation.goToPrevious();
  }

  function handleNext() {
    navigation.goToNext();
  }

  return (
    <div onWheel={handleWheel} className="h-11 shrink-0">
      {(text !== undefined || furtherDown !== 'nothing') && (
        <nav aria-label="Your messages" onMouseDown={handleMouseDown} className="centre-column flex h-full items-center gap-2 select-none">
          {text !== undefined && (
            <button
              type="button"
              aria-label={`Go to your message: ${text}`}
              title={text}
              onClick={handlePrevious}
              className="relative isolate -ml-2 flex h-7 min-w-0 flex-1 cursor-pointer items-center rounded-md px-2 text-left text-control text-chat-muted outline-none transition-colors duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] before:pointer-events-none before:absolute before:inset-0 before:-z-10 before:rounded-[inherit] before:bg-interactive-hover before:opacity-0 hover:text-foreground hover:before:opacity-100 focus-visible:text-foreground focus-visible:before:opacity-100 active:before:bg-interactive-active motion-reduce:transition-none"
            >
              <RollingPrompt index={previous} text={text} />
            </button>
          )}
          {text !== undefined && prompts.length > 1 && (
            <span className="shrink-0 text-small text-chat-muted tabular-nums">{`${previous + 1} of ${prompts.length}`}</span>
          )}
          <div className="ml-auto flex shrink-0 items-center gap-0.5">
            <IconButton label="Previous message" tooltip="Previous message" disabled={text === undefined} onClick={handlePrevious}>
              <ArrowUp size={14} aria-hidden="true" />
            </IconButton>
            <IconButton label={nextLabel} tooltip={nextLabel} disabled={furtherDown === 'nothing'} onClick={handleNext}>
              <ArrowDown size={14} aria-hidden="true" />
            </IconButton>
          </div>
        </nav>
      )}
    </div>
  );
}

// What the bar says for each message you sent, in order: its text, or for files sent alone
// their names, up to TEXT_LIMIT characters.
function promptTexts(messages: ChatMessage[]) {
  const texts: string[] = [];
  for (const message of messages) {
    if (message.role !== 'user') continue;
    const sent = message.text.trim() || (message.files ?? []).map((file) => file.name).join(', ');
    texts.push(sent.length > TEXT_LIMIT ? `${sent.slice(0, TEXT_LIMIT).trimEnd()}…` : sent);
  }
  return texts;
}
