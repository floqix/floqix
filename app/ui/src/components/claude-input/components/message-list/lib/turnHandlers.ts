import { useLayoutEffect, useRef } from 'react';
import type { ForkResult } from '@/lib/interfaces/ForkResult';

// What a turn in the conversation calls when you press its buttons (see Turn, in
// MessageList.tsx): rolling the conversation back to before the turn, forking it at the
// turn, opening the card of a command the turn ran in the background, sending your message
// again once Claude is signed in, and opening an image large. Each is the same function from
// one render to the next, so a message's Turn isn't drawn again only because the list was,
// and asks through the latest of what the list was given.
export class TurnHandlers {
  private onRollback?: (index: number) => void;
  private onFork?: (index: number) => Promise<ForkResult>;
  private onOpenCommand?: (id: string) => void;
  private onSendAgain?: (account?: string) => void;
  private onOpenImage?: (name: string, url: string) => void;

  // The handlers of the list that calls it, made once for it: a rollback asks through
  // the latest onRollback it was given, a fork through the latest onFork, a command's card
  // opens through the latest onOpenCommand, a message goes again through the latest
  // onSendAgain, and an image opens through the latest onOpenImage.
  static useTurnHandlers(
    onRollback?: (index: number) => void,
    onFork?: (index: number) => Promise<ForkResult>,
    onOpenCommand?: (id: string) => void,
    onSendAgain?: (account?: string) => void,
    onOpenImage?: (name: string, url: string) => void,
  ) {
    const handlers = useRef<TurnHandlers>(null);
    handlers.current ??= new TurnHandlers();
    // After each render, so a press asks through what the list was given last.
    useLayoutEffect(() => {
      handlers.current?.askThrough(onRollback, onFork, onOpenCommand, onSendAgain, onOpenImage);
    });
    return handlers.current;
  }

  // Rolls the conversation back to before the turn at index in its messages.
  readonly rollbackAt = (index: number) => this.onRollback?.(index);

  // Forks the conversation at the turn at index in its messages, resolving with what
  // came of it.
  readonly forkAt = (index: number) => this.onFork?.(index) ?? Promise.resolve<ForkResult>({});

  // Opens the card of the command Claude ran in the background, by its step's ID.
  readonly openCommand = (id: string) => this.onOpenCommand?.(id);

  // Sends your message again, now that Claude is signed in, as account when claude names
  // one.
  readonly sendAgain = (account?: string) => this.onSendAgain?.(account);

  // Opens the image called name, whose URL is url, large.
  readonly openImage = (name: string, url: string) => this.onOpenImage?.(name, url);

  private askThrough(
    onRollback?: (index: number) => void,
    onFork?: (index: number) => Promise<ForkResult>,
    onOpenCommand?: (id: string) => void,
    onSendAgain?: (account?: string) => void,
    onOpenImage?: (name: string, url: string) => void,
  ) {
    this.onRollback = onRollback;
    this.onFork = onFork;
    this.onOpenCommand = onOpenCommand;
    this.onSendAgain = onSendAgain;
    this.onOpenImage = onOpenImage;
  }
}
