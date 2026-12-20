import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import type { FocusEvent, KeyboardEvent, PointerEvent, WheelEvent } from 'react';
import type { Minimap } from '@/components/claude-input/components/message-list/minimap';
import type { ChatMessage } from '@/lib/bridge';
import { TurnPreview } from './components/TurnPreview';
import type { Drag } from './lib/Drag';

const KEY_STEP_PX = 48;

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
// - Any of these first stops the list following the newest message, as your own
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
  const [revealed, setRevealed] = useState(false);
  const drag = useRef<Drag | null>(null);
  const usable = geometry.markers.length > 0 && !geometry.crowded;

  // The fade only starts a frame after the first appearance.
  useEffect(() => {
    if (!usable || revealed) return;
    const frame = requestAnimationFrame(() => setRevealed(true));
    return () => cancelAnimationFrame(frame);
  }, [usable, revealed]);

  // Scrolls as a scrollbar would with its thumb centred at clientY.
  function scrollFromTrack(track: HTMLElement, clientY: number) {
    const travel = Math.max(1, track.clientHeight - geometry.thumbHeight);
    const offset = clientY - track.getBoundingClientRect().top - geometry.thumbHeight / 2;
    const top = Math.min(travel, Math.max(0, offset));
    minimap.scrollTo((top / travel) * minimap.metrics().maxScroll);
  }

  // The tick nearest the pointer, on the column (the event's currentTarget).
  function nearestTick(event: PointerEvent<HTMLDivElement>) {
    const y = event.clientY - event.currentTarget.getBoundingClientRect().top;
    let nearest = 0;
    geometry.markers.forEach((marker, index) => {
      if (Math.abs(marker.top - y) < Math.abs(geometry.markers[nearest].top - y)) nearest = index;
    });
    return nearest;
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    // On the ticks: the one pointed at, nearest the pointer. Where the ticks crowd, the
    // strip on top under the pointer can be a neighbour's.
    if (usable && event.button === 0 && event.target instanceof Element && event.target.closest('[data-turn-index]')) {
      const index = nearestTick(event);
      onJump();
      setPointed(index);
      minimap.scrollToTurn(index);
      return;
    }
    onUserScroll();
    if (!usable || event.button !== 0) return;
    scrollFromTrack(event.currentTarget, event.clientY);
    drag.current = { pointerId: event.pointerId, startY: event.clientY, startScrollTop: minimap.metrics().scrollTop };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (!usable) return;
    const active = drag.current;
    if (!active) {
      setPointed(nearestTick(event));
      return;
    }
    if (active.pointerId !== event.pointerId) return;
    onUserScroll();
    const travel = Math.max(1, event.currentTarget.clientHeight - geometry.thumbHeight);
    minimap.scrollTo(active.startScrollTop + ((event.clientY - active.startY) / travel) * minimap.metrics().maxScroll);
  }

  function handlePointerUp(event: PointerEvent<HTMLDivElement>) {
    if (drag.current?.pointerId !== event.pointerId) return;
    drag.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId);
  }

  function handleWheel(event: WheelEvent<HTMLDivElement>) {
    onUserScroll();
    if (!usable) return;
    minimap.scrollTo(minimap.metrics().scrollTop + event.deltaY);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    onUserScroll();
    if (!usable) return;
    const { scrollTop, maxScroll, clientHeight } = minimap.metrics();
    const page = Math.max(KEY_STEP_PX, clientHeight * 0.85);
    // Where each key takes the list; any other key, nowhere.
    const moves: Record<string, number | undefined> = {
      ArrowUp: scrollTop - KEY_STEP_PX,
      ArrowDown: scrollTop + KEY_STEP_PX,
      PageUp: scrollTop - page,
      PageDown: scrollTop + page,
      Home: 0,
      End: maxScroll,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    minimap.scrollTo(next);
  }

  // Keyboard focus points at the tick for where the list is, which brings up its card.
  // The focus a press gives leaves the tick pointed at alone.
  function handleFocus(event: FocusEvent<HTMLDivElement>) {
    const count = geometry.markers.length;
    if (!usable || count === 0 || !event.currentTarget.matches(':focus-visible')) return;
    setPointed(Math.min(count - 1, Math.round((geometry.percent / 100) * (count - 1))));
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
        revealed ? 'transition-opacity' : '',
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

// Plain text from Markdown for a card, cut to limit characters with an ellipsis: a
// code block becomes "code sample", a link its text, Markdown's marks become spaces,
// and runs of white space one space.
function previewText(markdown: string, limit: number) {
  const plain = markdown
    .replace(/```[\s\S]*?```/g, ' code sample ')
    .replace(/\[([^\]]+)]\([^)]*\)/g, '$1')
    .replace(/[*_`#>~]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return plain.length > limit ? `${plain.slice(0, limit - 1).trimEnd()}…` : plain;
}
