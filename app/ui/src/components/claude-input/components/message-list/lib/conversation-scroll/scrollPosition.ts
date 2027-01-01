import { useLayoutEffect, useRef, type createRef } from 'react';
import type { ChatMessage } from '@/lib/bridge';
import { ChangeNotifier } from '@/lib/changeNotifier';

// Where a scrolling list is scrolled to. It stays at the list's end while you're reading there,
// so the newest thing in it holds its distance from what sits under the list, as the
// conversation ends a fixed distance above the text box. It moves like this:
//
// - While you're at the end, the list stays there as its content grows or the list is
//   resized. A move of up to 48px happens at once. A longer one glides with the
//   browser's smooth scroll, unless the end is more than a screen away: then the list
//   lands there at once rather than riding through everything in between.
// - The end isn't the bottom of the last message: a spacer under the conversation
//   (spacerRef) is sized, while the list follows, so that at the end your latest
//   message sits 20% of the list's height below its top, at least 80px, with a little
//   of the turn before it showing above (promptInset, which the minimap also parks a
//   turn's message at). It shrinks as the reply fills the space under the message, and
//   stays as it is while you've scrolled away.
// - A resize of the list itself, such as the window's or the sidebar's, lands at once,
//   so the text reflows in place. So does showing the list, when it opens or when you
//   come back to its tab, even if a reply arrived while it was hidden.
// - Scrolling up, or to 64px or more from the end, stops the following. Scrolling back
//   down to within 64px of the end starts it again.
// - While Claude is working (live), a small nudge up is a pause, not leaving: if your
//   own scroll stops within 320px of the end (or 40% of the list's height, if less) and
//   nothing else happens for 1.8s, the list glides back to the end and follows again.
// - Sending a message (one you sent joining the conversation), or asking for the latest
//   (jumpToLatest, the button that shows while you're away from the end), brings you
//   back to the end even from far up: the list follows again at once, cuts to a screen
//   short of the end and glides the rest.
// - Whether the list is following can be watched (useFollowing), as JumpToLatest's
//   button shows only while it isn't.
// - A wheel, touch or key that could take you up, or anything you do on the minimap
//   (pause), stops a glide where it is and holds the following for 250ms, so the
//   scroll it causes decides.
// - Pressing a turn's tick in the minimap (jumping) does the same, but is a jump, not a
//   nudge: the list doesn't return to the end by itself afterwards, even close to it
//   while Claude works.
// - Going to a message you sent, from the bar over the conversation (goTo), glides the
//   list until the message sits where a pressed tick puts one, cutting to a screen short
//   of it first when it's further. The list stays there too, unless that's its end, where
//   it follows again. The wheel stops the glide, whichever way you turn it (wheeled).
// - Opening something in the conversation, such as a long message you sent (release),
//   stops a glide and the following where you are, so the list doesn't pull what you
//   opened away from you.
// - With reduced motion, or while the window is hidden, every move happens at once.
//
// One ScrollPosition is made by useScrollPosition for the component that calls it, for its list.
export class ScrollPosition {
  private static readonly AT_ONCE_PX = 48;
  private static readonly AWAY_PX = 64;
  // A scroll event within this distance of where we sent the list is ours, not yours.
  private static readonly OURS_PX = 2;
  private static readonly PAUSE_MS = 250;
  // A smooth scroll is surely over by now, even if its scrollend event never came.
  private static readonly GLIDE_LIMIT_MS = 1500;
  // Where the latest message parks at the end: this share of the list's height below its
  // top, but no less than the floor.
  private static readonly PROMPT_INSET_SHARE = 0.2;
  private static readonly PROMPT_INSET_MIN_PX = 80;
  // The pause after a small nudge up, and the scrolls that count as your nudge: those
  // this soon after your input.
  private static readonly RELATCH_AFTER_MS = 1800;
  private static readonly RELATCH_INTENT_MS = 400;

  private readonly listRef: ReturnType<typeof createRef<HTMLElement>>;
  private readonly contentRef: ReturnType<typeof createRef<HTMLElement>>;
  private readonly spacerRef: ReturnType<typeof createRef<HTMLElement>>;
  private following = true;
  private readonly changes = new ChangeNotifier();
  // Where our last move sent the list, and while it glides there, where the glide
  // started and when it was last aimed: scroll events in between are the glide's.
  private sentTo?: number;
  private glideFrom?: number;
  private aimedAt = 0;
  private lastTop = 0;
  private pausedUntil = 0;
  private pauseTimer?: number;
  private lastSize = '';
  // Whether Claude is working on a reply, when you last reached for the list (wheel,
  // touch, keys, minimap), and the pending return after a small nudge up.
  private live = false;
  private intentAt = 0;
  private relatchTimer?: number;
  // How many messages the conversation had when it last changed, so one that joins it
  // can be told.
  private messageCount: number;

  private constructor(
    listRef: ReturnType<typeof createRef<HTMLElement>>,
    contentRef: ReturnType<typeof createRef<HTMLElement>>,
    spacerRef: ReturnType<typeof createRef<HTMLElement>>,
    messageCount: number,
  ) {
    this.listRef = listRef;
    this.contentRef = contentRef;
    this.spacerRef = spacerRef;
    this.messageCount = messageCount;
  }

  // Where a conversation's list is scrolled to, for the component that calls it, made once
  // for it. listRef is the scrolling element, contentRef the element inside it that holds
  // the messages, and spacerRef the empty element after that; the list follows when the
  // list or its content changes size. A message you sent carries data-turn-start, and
  // one that joins the conversation (messages) brings you back to the end. live says
  // whether Claude is working on a reply.
  static useScrollPosition(
    listRef: ReturnType<typeof createRef<HTMLElement>>,
    contentRef: ReturnType<typeof createRef<HTMLElement>>,
    spacerRef: ReturnType<typeof createRef<HTMLElement>>,
    messages: ChatMessage[],
    live: boolean,
  ) {
    const position = useRef<ScrollPosition>(null);
    position.current ??= new ScrollPosition(
      listRef,
      contentRef,
      spacerRef,
      messages.length,
    );

    // While the list is shown. In a hidden tab React stops its effects, and starts them
    // again when the tab comes back. A layout effect, so the list is at its end before
    // it's painted.
    useLayoutEffect(
      () => position.current?.watch(),
      [listRef, contentRef],
    );

    // A message you send brings you back to the end, even if you had scrolled up.
    useLayoutEffect(() => position.current?.conversationChanged(messages), [messages]);

    // While Claude works, a small nudge up returns to the end by itself.
    useLayoutEffect(() => position.current?.setLive(live), [live]);

    return position.current;
  }

  // Whether position stays at the list's end now, for the component that calls it, drawn
  // again each time that starts or stops.
  static useFollowing(position: ScrollPosition) {
    return ChangeNotifier.useValue(position.changes, () => position.following);
  }

  // How far below the top of the scrolling list a message you sent parks, in px: where
  // your latest one sits at the end, and where pressing a turn's tick in the minimap puts
  // that turn's message (see Minimap), as going to one does (goTo).
  static promptInset(list: HTMLElement) {
    return Math.max(ScrollPosition.PROMPT_INSET_MIN_PX, Math.round(list.clientHeight * ScrollPosition.PROMPT_INSET_SHARE));
  }

  // A scroll event (the list's onScroll). Ours are recognised by where they land; any
  // other is yours, and decides whether you've left the end or come back to it.
  scrolled() {
    const list = this.listRef.current;
    if (!list) return;
    const top = list.scrollTop;
    const up = this.wentUp(top);
    if (this.isOurs(top)) return;
    const fromEnd = ScrollPosition.endOf(list) - top;
    if (fromEnd >= ScrollPosition.AWAY_PX || (up && fromEnd > ScrollPosition.OURS_PX)) {
      this.setFollowing(false);
      this.glideFrom = undefined;
      // Your own nudge, or the scrolling that carries on after it, re-arms the return
      // while it stays near the end.
      if (this.nudging() && fromEnd <= ScrollPosition.relatchBand(list)) this.scheduleRelatch();
      else this.clearRelatch();
    } else if (!up) {
      this.clearRelatch();
      this.setFollowing(true);
    }
  }

  // The browser finished a scroll (the list's onScrollEnd). A scrollend can arrive late
  // from an earlier move, so only a landing where the glide was going, or at the end,
  // ends the glide. Then the list catches up with anything that grew meanwhile.
  readonly scrollEnded = () => {
    const list = this.listRef.current;
    if (!list || !this.glideLanded(list)) return;
    this.glideFrom = undefined;
    this.follow();
  };

  // You're about to scroll: a wheel, touch or key that could take you up, or anything you
  // do on the minimap. The scroll that follows is yours, even if it lands exactly where
  // we last sent the list, as a jump to the end does. While Claude works, a scroll that
  // stays near the end is a nudge (see scrolled).
  readonly pause = () => {
    this.hold();
    this.intentAt = performance.now();
  };

  // You turned the wheel over the list, by deltaY. Up, that could take you from the end
  // (see pause). Down, it can only stop a glide to a message you asked for.
  wheeled(deltaY: number) {
    if (deltaY < 0) return this.pause();
    const list = this.listRef.current;
    if (list && !this.following) this.stopGlide(list);
  }

  // You're about to jump to a turn, by pressing its tick in the minimap: as pause, but
  // the scroll that follows is no nudge, so the list stays where the jump takes it.
  readonly jumping = () => {
    this.hold();
    this.intentAt = 0;
    this.clearRelatch();
  };

  // To a message you sent, whose top is at top in what the list scrolls, or as near its
  // place as the list goes. Going down to one that parks at the end is going to the end.
  goTo(top: number) {
    const list = this.listRef.current;
    if (!list) return;
    const end = ScrollPosition.endOf(list);
    const place = Math.min(end, Math.max(0, top - ScrollPosition.promptInset(list)));
    const from = this.headedFor();
    if (place > from && end - place < ScrollPosition.AWAY_PX) return this.jumpToLatest();
    this.jumping();
    this.setFollowing(false);
    if (ScrollPosition.atOnce()) return this.jump(list, place);
    this.glideLastScreen(list, place, from);
  }

  // You took over without scrolling, by opening something in the conversation: stop
  // following where you are. Scrolling back to the end starts it again.
  release() {
    const list = this.listRef.current;
    if (list) this.stopGlide(list);
    this.clearRelatch();
    this.setFollowing(false);
  }

  // Back to the end, wherever you were: you asked for the latest, or sent a message.
  readonly jumpToLatest = () => {
    this.clearRelatch();
    this.setFollowing(true);
    this.endHold();
    this.toEnd(true);
  };

  // How far down the list is scrolled, or while it glides, will be once it lands.
  headedFor() {
    if (this.gliding() && this.sentTo !== undefined) return this.sentTo;
    return this.listRef.current?.scrollTop ?? 0;
  }

  // Whether the list is at its end, or will be once it lands: it follows the end, or has
  // nowhere further down to go.
  atEnd() {
    const list = this.listRef.current;
    return this.following || !list || ScrollPosition.endOf(list) - this.headedFor() < ScrollPosition.OURS_PX;
  }

  // Follows the sizes of the list and its content until the returned function is called.
  // The first size it sees counts as a resize of the list, so it lands at once.
  private watch() {
    const list = this.listRef.current;
    const content = this.contentRef.current;
    if (!list || !content) return;
    this.lastSize = '';
    const observer = new ResizeObserver(() => this.resized());
    observer.observe(list);
    observer.observe(content);
    return () => {
      observer.disconnect();
      this.endHold();
      this.clearRelatch();
      this.glideFrom = undefined;
    };
  }

  // The conversation changed (messages): when a message joins it and the last is one
  // you sent, you sent it, which brings you back to the end.
  private conversationChanged(messages: ChatMessage[]) {
    const added = messages.length > this.messageCount;
    this.messageCount = messages.length;
    if (added && messages.at(-1)?.role === 'user') this.jumpToLatest();
  }

  // Whether Claude is working on a reply.
  private setLive(value: boolean) {
    this.live = value;
  }

  private static relatchBand(list: HTMLElement) {
    return Math.min(320, Math.round(list.clientHeight * 0.4));
  }

  private static endOf(list: HTMLElement) {
    return Math.max(0, list.scrollHeight - list.clientHeight);
  }

  private static atOnce() {
    return document.hidden || matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  private gliding() {
    return this.glideFrom !== undefined && performance.now() - this.aimedAt < ScrollPosition.GLIDE_LIMIT_MS;
  }

  // Whether a scroll that landed at top is one of ours: where our last move sent the
  // list, or, while a glide is under way, anywhere on its way there.
  private isOurs(top: number) {
    const { sentTo, glideFrom } = this;
    if (sentTo === undefined) return false;
    if (Math.abs(top - sentTo) < ScrollPosition.OURS_PX) return true;
    return (
      this.gliding() &&
      glideFrom !== undefined &&
      top >= Math.min(glideFrom, sentTo) - ScrollPosition.OURS_PX &&
      top <= Math.max(glideFrom, sentTo) + ScrollPosition.OURS_PX
    );
  }

  // Whether the last glide goes up, to a message you asked for. One to the end goes down.
  private glidesUp() {
    return this.glideFrom !== undefined && this.sentTo !== undefined && this.sentTo < this.glideFrom;
  }

  // Whether a glide under way has landed: the list is where it was going, or at its end,
  // unless the glide goes up, as it can start there.
  private glideLanded(list: HTMLElement) {
    if (this.glideFrom === undefined) return false;
    const top = list.scrollTop;
    if (this.sentTo !== undefined && Math.abs(top - this.sentTo) < ScrollPosition.OURS_PX) return true;
    return !this.glidesUp() && ScrollPosition.endOf(list) - top < ScrollPosition.OURS_PX;
  }

  // Whether the list went up since the last scroll event, now that one has landed at top.
  private wentUp(top: number) {
    const up = top < this.lastTop - 1;
    this.lastTop = top;
    return up;
  }

  // Whether you're nudging the list: a return to the end is pending after a nudge, or you
  // reached for the list (wheel, touch, keys, minimap) just now.
  private nudging() {
    return this.relatchTimer !== undefined || performance.now() - this.intentAt < ScrollPosition.RELATCH_INTENT_MS;
  }

  // Whether the following is held for a moment, so the scroll you're causing decides (see
  // hold).
  private holding() {
    return performance.now() < this.pausedUntil;
  }

  // Ends a hold before its time, or as its time runs out.
  private endHold() {
    this.pausedUntil = 0;
    clearTimeout(this.pauseTimer);
  }

  // Whether the list itself changed size since it was last measured, rather than only its
  // content. The border box: a scrollbar appearing narrows the content, not the list.
  private listResized(list: HTMLElement) {
    const size = `${list.offsetWidth}x${list.offsetHeight}`;
    const resized = size !== this.lastSize;
    this.lastSize = size;
    return resized;
  }

  // Starts or stops the following, and tells whoever watches it.
  private setFollowing(value: boolean) {
    if (this.following === value) return;
    this.following = value;
    this.changes.notify();
  }

  // Sizes the spacer under the conversation so that, at the end, the latest message
  // you sent sits at its inset below the top of the list. Layout offsets, which a
  // message still rising into place doesn't change; the content is positioned. What's
  // below the message is measured on the content, not on the list's scroll height,
  // which is never less than the list's own height, so under a short conversation it
  // would count the empty space as conversation.
  private sizeSpacer(list: HTMLElement) {
    const content = this.contentRef.current;
    const spacer = this.spacerRef.current;
    if (!content || !spacer) return;
    const prompts = content.querySelectorAll<HTMLElement>('[data-turn-start]');
    const latest = prompts[prompts.length - 1];
    let height = 0;
    if (latest) {
      const below = Math.max(0, content.offsetHeight - latest.offsetTop);
      height = Math.max(0, Math.round(list.clientHeight - ScrollPosition.promptInset(list) - below));
    }
    if (Math.abs(spacer.offsetHeight - height) > 0.5) spacer.style.height = `${height}px`;
  }

  private jump(list: HTMLElement, top: number) {
    this.glideFrom = undefined;
    if (Math.abs(list.scrollTop - top) < 1) return;
    list.scrollTop = top;
    this.sentTo = list.scrollTop;
  }

  private glide(list: HTMLElement, top: number) {
    if (!this.gliding()) this.glideFrom = list.scrollTop;
    this.aimedAt = performance.now();
    this.sentTo = top;
    list.scrollTo({ top, behavior: 'smooth' });
  }

  // Glides to top, cutting to a screen short of it first when it's further than that. from
  // is where the list was, or was gliding to, until now: when it turns round, the browser
  // can still report it a little further that way, which is the old glide's doing too.
  private glideLastScreen(list: HTMLElement, top: number, from: number) {
    const distance = top - list.scrollTop;
    if (Math.abs(distance) > list.clientHeight) this.jump(list, top - Math.sign(distance) * list.clientHeight);
    this.glide(list, top);
    this.glideFrom = distance < 0 ? Math.max(list.scrollTop, from) : Math.min(list.scrollTop, from);
  }

  // Stops a glide where it is. The browser doesn't: your wheel or touch during a smooth
  // scroll is overridden by it, so this runs as soon as you start to scroll. Two
  // writes, because the browser can skip a write to where it already is instead of
  // ending the glide.
  private stopGlide(list: HTMLElement) {
    if (!this.gliding()) return;
    this.glideFrom = undefined;
    const top = list.scrollTop;
    list.scrollTop = top + 1;
    list.scrollTop = top;
    this.sentTo = list.scrollTop;
  }

  // Brings the list to its end. After a send, a long way glides as well.
  private toEnd(afterSend: boolean) {
    const list = this.listRef.current;
    if (!list) return;
    const from = this.headedFor();
    if (this.glidesUp()) this.stopGlide(list);
    this.sizeSpacer(list);
    const end = ScrollPosition.endOf(list);
    if (ScrollPosition.atOnce()) return this.jump(list, end);
    if (this.gliding()) {
      // Let a glide under way land, unless the end has moved far from where it's
      // going. Once it lands, scrollEnded catches up with the rest.
      if (this.sentTo === undefined || Math.abs(end - this.sentTo) > ScrollPosition.AT_ONCE_PX) this.glide(list, end);
      return;
    }
    const distance = end - list.scrollTop;
    const far = distance > list.clientHeight;
    if (distance <= ScrollPosition.AT_ONCE_PX || (far && !afterSend)) return this.jump(list, end);
    this.glideLastScreen(list, end, from);
  }

  private follow() {
    if (this.following && !this.holding()) this.toEnd(false);
  }

  // The list or its content changed size (the ResizeObserver's callback). A resize of
  // the list itself lands at once, so the text reflows in place.
  private resized() {
    const list = this.listRef.current;
    if (!list) return;
    if (!this.listResized(list)) return this.follow();
    if (!this.following || this.holding()) return;
    this.stopGlide(list);
    this.sizeSpacer(list);
    this.jump(list, ScrollPosition.endOf(list));
  }

  private clearRelatch() {
    clearTimeout(this.relatchTimer);
    this.relatchTimer = undefined;
  }

  // After a small nudge up while Claude works: back to the end once you've been still
  // for a moment, if you're still near it and Claude is still working.
  private scheduleRelatch() {
    this.clearRelatch();
    this.relatchTimer = setTimeout(() => {
      this.relatchTimer = undefined;
      const list = this.listRef.current;
      if (!list || this.following || !this.live) return;
      if (ScrollPosition.endOf(list) - list.scrollTop > ScrollPosition.relatchBand(list)) return;
      this.jumpToLatest();
    }, ScrollPosition.RELATCH_AFTER_MS);
  }

  // Stops a glide where it is and holds the following for a moment, so the scroll you're
  // about to cause decides whether you stay at the end.
  private hold() {
    const list = this.listRef.current;
    if (list) this.stopGlide(list);
    this.sentTo = undefined;
    this.pausedUntil = performance.now() + ScrollPosition.PAUSE_MS;
    clearTimeout(this.pauseTimer);
    this.pauseTimer = setTimeout(() => {
      this.endHold();
      this.follow();
    }, ScrollPosition.PAUSE_MS);
  }
}
