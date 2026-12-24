import { useLayoutEffect, useRef, type RefObject } from 'react';
import { FollowEnd } from '@/components/claude-input/components/message-list/followEnd';
import type { DockedBubble } from './interfaces/DockedBubble';
import type { PromptPlace } from './interfaces/PromptPlace';

// Which of the messages you sent have scrolled away above what a chat shows, for the
// options that keep the closest of them in view, and what takes you to one.
//
// - The closest is the last message whose bubble has gone up under the conversation's top
//   edge. As you go to it, it comes back into view, so the one before it is the closest.
// - Going to a message glides the conversation until the message sits where your latest
//   one does at the end, a fifth of the way down (FollowEnd.promptInset), as pressing its
//   tick in the minimap does. One more than a screen away cuts to a screen short of it
//   first. Under reduced motion it goes at once. While it glides, the closest is already
//   the one it will be there, so a second click goes one further up.
//
// One PromptsAbove watches one chat, made by usePromptsAbove for the component that draws
// the chat, which calls measure as the conversation scrolls and landed once it stops.
export class PromptsAbove {
  // How much of a bubble may be left under the conversation's top edge, where it has all
  // but faded out, for it to count as gone.
  private static readonly FADED_PX = 16;
  // The fade at the conversation's top edge (see MessageList.css).
  private static readonly FADE_PX = 24;
  // Where a bubble stays in the strip over the conversation: its top, its height once
  // it's down to one line, and the gap to the next one that pushes it out.
  private static readonly DOCK_TOP_PX = 5;
  private static readonly DOCK_HEIGHT_PX = 34;
  private static readonly DOCK_GAP_PX = 8;
  // A message this far from where it parks still counts as there.
  private static readonly PARKED_PX = 2;
  // A glide is surely over by now, even if its scrollend event never came.
  private static readonly GLIDE_LIMIT_MS = 1500;

  private readonly getChat: () => HTMLElement | null;
  private readonly listeners = new Set<() => void>();
  private closestAbove = -1;
  private nextBelow = -1;
  private staysInStrip = -1;
  private bubbles: DockedBubble[] = [];
  // Where a glide under way is taking the conversation, and the timer that ends it at the
  // latest.
  private glideTo: number | null = null;
  private glideLimit: number | undefined;

  private constructor(getChat: () => HTMLElement | null) {
    this.getChat = getChat;
  }

  // The messages above what a chat shows, for the component that calls it, made once for
  // it. chatRef is the element that holds the strip and the conversation under it.
  static usePromptsAbove(chatRef: RefObject<HTMLElement | null>) {
    const prompts = useRef<PromptsAbove | null>(null);
    prompts.current ??= new PromptsAbove(() => chatRef.current);
    useLayoutEffect(() => prompts.current?.watch(), []);
    return prompts.current;
  }

  // Finds the messages again, and tells whoever draws them when something changed.
  readonly measure = () => {
    const list = this.list();
    if (!list || list.clientHeight === 0) return;
    const places = PromptsAbove.placesIn(list);
    const top = this.glideTo ?? list.scrollTop;
    const closest = places.findLastIndex((place) => place.bubbleBottom <= top + PromptsAbove.FADED_PX);
    const next = PromptsAbove.nextFrom(list, places, top);
    const stays = places.findLastIndex((place) => PromptsAbove.staysAt(place, this.listTop(list) - top));
    const bubbles = this.bubblesOver(list, places);
    const same =
      closest === this.closestAbove &&
      next === this.nextBelow &&
      stays === this.staysInStrip &&
      JSON.stringify(bubbles) === JSON.stringify(this.bubbles);
    if (same) return;
    this.closestAbove = closest;
    this.nextBelow = next;
    this.staysInStrip = stays;
    this.bubbles = bubbles;
    for (const listener of this.listeners) listener();
  };

  // The conversation stopped scrolling. A glide is over only once it's where it was going,
  // as the cut before a long one says it stopped too, after the glide has started.
  readonly landed = () => {
    const list = this.list();
    if (list && this.glideTo !== null && Math.abs(list.scrollTop - this.glideTo) > PromptsAbove.PARKED_PX) return;
    this.endGlide();
  };

  // Takes the conversation to the message at index, or to its end past the last one.
  readonly goTo = (index: number) => {
    const list = this.list();
    if (!list) return;
    const end = PromptsAbove.endOf(list);
    const place = PromptsAbove.placesIn(list).at(index);
    const top = place && index >= 0 ? Math.min(end, Math.max(0, place.top - FollowEnd.promptInset(list))) : end;
    const distance = top - list.scrollTop;
    if (Math.abs(distance) < 1) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      list.scrollTop = top;
      return;
    }
    if (Math.abs(distance) > list.clientHeight) list.scrollTop = top - Math.sign(distance) * list.clientHeight;
    clearTimeout(this.glideLimit);
    this.glideLimit = window.setTimeout(this.endGlide, PromptsAbove.GLIDE_LIMIT_MS);
    this.glideTo = top;
    list.scrollTo({ top, behavior: 'smooth' });
    this.measure();
  };

  readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  // The closest message above what the chat shows, by its place among those you sent, or
  // -1 when there's none.
  readonly closest = () => this.closestAbove;

  // The next message down from the one you're reading, one past the last when only the
  // conversation's end is left, or -1 at its end.
  readonly next = () => this.nextBelow;

  // The message whose bubble stays in the strip, by its place among those you sent, or -1
  // when there's none. It's the closest, but for a long one that's still rolling up.
  readonly inStrip = () => this.staysInStrip;

  // The bubbles drawn over the strip: the one that stays there, and while the next one
  // arrives, both.
  readonly docked = () => this.bubbles;

  // Measures whenever the conversation or what's in it changes size, until the returned
  // function is called.
  private watch() {
    const list = this.list();
    const content = list?.firstElementChild;
    if (!list || !content) return;
    const observer = new ResizeObserver(this.measure);
    observer.observe(list);
    observer.observe(content);
    this.measure();
    return () => {
      observer.disconnect();
      clearTimeout(this.glideLimit);
    };
  }

  private readonly endGlide = () => {
    clearTimeout(this.glideLimit);
    this.glideTo = null;
    this.measure();
  };

  // The scrolling conversation, which MessageList draws as a log.
  private list() {
    return this.getChat()?.querySelector<HTMLElement>('[role="log"]') ?? null;
  }

  // How far under the chat's top edge, and so the strip's, the conversation starts.
  private listTop(list: HTMLElement) {
    return list.getBoundingClientRect().top - (this.getChat()?.getBoundingClientRect().top ?? 0);
  }

  // Whether a bubble stays in the strip, with the conversation moved by shift.
  private static staysAt(place: PromptPlace, shift: number) {
    return place.bubbleTop + shift < PromptsAbove.DOCK_TOP_PX;
  }

  // Each bubble that has reached the fade at the conversation's top edge, as it's drawn
  // over it: it goes on up with the scroll into the strip, where its top stays while the
  // rest rolls up under its first line, until the next one arrives and pushes it out.
  private bubblesOver(list: HTMLElement, places: PromptPlace[]) {
    if (list.scrollTop <= 0) return [];
    const listTop = this.listTop(list);
    const shift = listTop - list.scrollTop;
    const last = places.findLastIndex((place) => place.bubbleTop + shift < listTop + PromptsAbove.FADE_PX);
    if (last === -1) return [];
    const arriving = PromptsAbove.bubbleAt(places, last, shift, Infinity);
    const pushed = last > 0 ? PromptsAbove.bubbleAt(places, last - 1, shift, arriving.top - PromptsAbove.DOCK_GAP_PX) : undefined;
    return pushed && pushed.top + pushed.height > 0 ? [pushed, arriving] : [arriving];
  }

  // Where the bubble at index is drawn over the strip, with the conversation moved by
  // shift, and no lower than lowest, where the next one starts.
  private static bubbleAt(places: PromptPlace[], index: number, shift: number, lowest: number): DockedBubble {
    const place = places[index];
    const top = Math.max(PromptsAbove.DOCK_TOP_PX, place.bubbleTop + shift);
    const height = Math.max(PromptsAbove.DOCK_HEIGHT_PX, place.bubbleBottom + shift - top);
    return {
      index,
      top: Math.min(top, lowest - height),
      height,
      width: place.width,
      whole: height >= place.bubbleBottom - place.bubbleTop,
      stays: PromptsAbove.staysAt(place, shift),
    };
  }

  // The next message down from where the conversation is at top (see next).
  private static nextFrom(list: HTMLElement, places: PromptPlace[], top: number) {
    if (PromptsAbove.endOf(list) - top <= PromptsAbove.PARKED_PX) return -1;
    const parked = top + FollowEnd.promptInset(list) + PromptsAbove.PARKED_PX;
    const next = places.findIndex((place) => place.top > parked);
    return next === -1 ? places.length : next;
  }

  private static endOf(list: HTMLElement) {
    return Math.max(0, list.scrollHeight - list.clientHeight);
  }

  // Where each message you sent is in the conversation's scrolled content. Its bubble is
  // the last thing in it but one, over the row with its time (see UserMessage). Where it
  // is comes from its layout, which a message still rising into place doesn't change, and
  // its width from its box, as the layout's is rounded, a hair too narrow for its text.
  private static placesIn(list: HTMLElement): PromptPlace[] {
    const content = list.firstElementChild;
    if (!(content instanceof HTMLElement)) return [];
    const places: PromptPlace[] = [];
    for (const message of content.children) {
      const bubble = message.children[message.children.length - 2];
      if (!(message instanceof HTMLElement) || !message.hasAttribute('data-turn-start') || !(bubble instanceof HTMLElement)) continue;
      const bubbleTop = content.offsetTop + bubble.offsetTop;
      places.push({
        top: content.offsetTop + message.offsetTop,
        bubbleTop,
        bubbleBottom: bubbleTop + bubble.offsetHeight,
        width: bubble.getBoundingClientRect().width,
      });
    }
    return places;
  }
}
