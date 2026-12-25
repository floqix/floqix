import { useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { FocusEvent, KeyboardEvent, PointerEvent, WheelEvent } from 'react';
import type { Minimap } from '@/components/claude-input/components/message-list/lib/minimap';
import type { ChatMessage } from '@/lib/bridge';
import { TurnPreview } from './components/TurnPreview';
import type { Drag } from './lib/Drag';
import { FirstAppearance } from './lib/firstAppearance';

// The conversation's scrollbar: a 24px column at the list's right edge, 12px in from
// its top and bottom, with a short grey tick for each turn (see Minimap, which measures
// them). The turn you're reading has a longer, darker tick. No thumb is drawn, and the
// list's own scrollbar is hidden.
//
// - Pointing at the column brings up its ticks, and the one nearest the pointer grows
//   long and dark with its neighbours swelling around it (TurnMinimap.css), next to a
//   card that shows that turn's message and the start of Claude's reply (TurnPreview).
// - Pressing a tick brings that turn's message into view at once, where your latest
//   message sits at the end of the list (see Minimap). The press goes to the
//   tick grown long, the one nearest the pointer, also where the ticks crowd closer
//   than the 8px each takes the pointer in. Pressing anywhere else in the column
//   scrolls as a scrollbar would, with an invisible thumb centred under the pointer,
//   and dragging keeps scrolling.
// - The wheel over the column scrolls the list. With the keyboard on the column, the
//   arrows move 48px, Page Up and Page Down most of a screen, Home and End to the ends.
// - Any of these first stops the list following the latest message, as your own
//   scrolling would (onUserScroll); pressing a tick, as a jump (onJump), which the list
//   doesn't return from by itself, even close to the end while Claude works.
//
// It shows as soon as there's a turn, even before the list needs to scroll. As the user
// asked, it stays as the chat narrows, such as when the side panel opens: the chat keeps
// room for it at its right, 16px clear of the text (see ClaudeInput). It hides, out of
// the way, only if the list is ever too narrow for both it and the text. Its first
// appearance is at once; after that it fades in and out over 150ms. Keyboard focus
// rings it in 60% of the accent blue.
//
// minimap comes from Minimap.useTurnMinimap; messages are the conversation's, for
// the cards.
interface TurnMinimapProps {
  minimap: Minimap;
  messages: ChatMessage[];
  onUserScroll: () => void;
  onJump: () => void;
}

export function TurnMinimap({ minimap, messages, onUserScroll, onJump }: TurnMinimapProps) {
  const geometry = useSyncExternalStore(minimap.subscribe, minimap.getSnapshot);
  const previews = useMemo(() => turnPreviews(messages), [messages]);
  // The tick nearest the pointer, or picked by keyboard focus.
  const [pointed, setPointed] = useState<number | null>(null);
  const drag = useRef<Drag | null>(null);
  const usable = geometry.markers.length > 0 && !geometry.crowded;
  const fades = FirstAppearance.useFades(usable);

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // On the ticks: the one pointed at, nearest the pointer. Where the ticks crowd, the
    // hit target on top under the pointer can be a neighbour's.
    if (usable && event.button === 0 && event.target instanceof Element && event.target.closest('[data-turn-index]')) {
      const index = minimap.tickNearest(event.clientY);
      onJump();
      setPointed(index);
      minimap.scrollToTurn(index);
      return;
    }
    onUserScroll();
    if (!usable || event.button !== 0) return;
    // Anywhere else, as a scrollbar's track: the thumb under the pointer, and dragged from
    // there.
    minimap.scrollToPointer(event.clientY);
    drag.current = { pointerId: event.pointerId, startY: event.clientY, startScrollTop: minimap.metrics().scrollTop };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!usable) return;
    const active = drag.current;
    if (!active) {
      setPointed(minimap.tickNearest(event.clientY));
      return;
    }
    if (active.pointerId !== event.pointerId) return;
    onUserScroll();
    minimap.scrollByDrag(active.startScrollTop, event.clientY - active.startY);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    onUserScroll();
    if (!usable) return;
    minimap.scrollBy(event.deltaY);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onUserScroll();
    if (usable && minimap.scrollByKey(event.key)) event.preventDefault();
  }

  // Keyboard focus points at the tick for where the list is, which brings up its card.
  // The focus a press gives leaves the tick pointed at alone.
  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    if (!usable || !event.currentTarget.matches(':focus-visible')) return;
    setPointed(minimap.tickForScroll());
  }

  function handleLeave() {
    setPointed(null);
  }

  const preview = usable && pointed !== null ? previews[pointed] : undefined;

  return (
    <div
      ref={minimap.trackRef}
      role="scrollbar"
      aria-label="Conversation scrollbar"
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={geometry.percent}
      aria-hidden={geometry.crowded || undefined}
      tabIndex={usable ? 0 : -1}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      onPointerLeave={handleLeave}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      onFocus={handleFocus}
      onBlur={handleLeave}
      className={[
        'turn-minimap group/minimap absolute inset-y-3 right-1 z-10 w-6 touch-none rounded-full outline-none focus-visible:ring-1 focus-visible:ring-minimap-focus',
        fades ? 'transition-opacity' : '',
        usable ? 'cursor-pointer opacity-100' : 'pointer-events-none opacity-0',
      ].join(' ')}
    >
      <div className="absolute inset-0 cursor-grab group-active/minimap:cursor-grabbing">
        {geometry.markers.map((marker, index) => {
          const distance = pointed === null ? Infinity : Math.abs(index - pointed);
          return (
            <span
              key={index}
              data-turn-index={index}
              onPointerEnter={() => setPointed(index)}
              className="turn-minimap-hit"
              style={{ top: marker.top }}
            >
              <span
                aria-hidden="true"
                className={[
                  'turn-minimap-tick',
                  index === geometry.current ? 'is-current' : '',
                  distance === 2 ? 'is-near' : '',
                  distance === 1 ? 'is-adjacent' : '',
                  distance === 0 ? 'is-pointed' : '',
                ].join(' ')}
              />
            </span>
          );
        })}
      </div>
      {preview && pointed !== null && geometry.markers[pointed] && (
        <TurnPreview top={geometry.markers[pointed].top} title={preview.title} detail={preview.detail} />
      )}
    </div>
  );
}

// What each turn's card says: the message you sent, or for files sent alone their
// names, and the last of Claude's replies in the turn, unless it says the same. A turn
// still waiting for its reply, or one that ended in an error, shows only the message.
function turnPreviews(messages: ChatMessage[]) {
  const turns: { title: string; reply: string }[] = [];
  for (const message of messages) {
    if (message.role === 'user') {
      const sent = message.text || (message.files ?? []).map((file) => file.name).join(', ');
      turns.push({ title: previewText(sent, 120), reply: '' });
    } else if (message.role === 'claude' && message.text?.trim()) {
      const turn = turns.at(-1);
      if (turn) turn.reply = message.text;
    }
  }
  return turns.map(({ title, reply }) => {
    const detail = reply ? previewText(reply, 240) : '';
    return { title, detail: detail && detail !== title ? detail : '' };
  });
}

// Plain text from Markdown for a card, cut to limit characters with an ellipsis: a code
// block becomes "code block", a link its text, Markdown's own characters become spaces,
// and runs of white space one space.
function previewText(markdown: string, limit: number) {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' code block ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/[*_`#>~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > limit ? `${plain.slice(0, limit - 1).trimEnd()}…` : plain;
}
