import { createRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { ChangeNotifier } from '@/lib/changeNotifier';
import { SampleImages } from './sampleImages';

// The session in a demo: the images in its chat, which of them is open, and what its side panel
// shows. Where an image opens is the option's: over the window, or with inPanel in a tab of the
// side panel, which then opens and closes with it.
//
// An image takes the focus as it opens, and as with the app's dialogs, closing it gives the focus
// back to what had the keyboard's, or else to the text box.
export class DemoSession {
  private readonly changes = new ChangeNotifier();
  private readonly inPanel: boolean;
  private attached = true;
  private imageName?: string;
  private panelOpen = false;
  private panelTab = 'artifacts';
  private opener?: HTMLElement;

  // The text box of its chat, and the view of an open image, where that zooms (see ZoomView).
  readonly promptRef = createRef<HTMLTextAreaElement>();
  readonly viewRef = createRef<HTMLDivElement>();

  private constructor(inPanel: boolean) {
    this.inPanel = inPanel;
  }

  static useDemoSession(inPanel = false) {
    const [session] = useState(() => new DemoSession(inPanel));
    ChangeNotifier.useChanges(session.changes);
    return session;
  }

  // Every image in the chat, from the top.
  images() {
    return [...SampleImages.SENT, ...SampleImages.IN_REPLY, ...this.attachedImages()];
  }

  // Those attached to the message you're writing.
  attachedImages() {
    return this.attached ? [SampleImages.ATTACHED] : [];
  }

  // The image that was opened last, unless it has been closed or is no longer there.
  image() {
    return this.images().find(({ name }) => name === this.imageName);
  }

  // Which of the images it is, from 0.
  position() {
    return this.images().findIndex(({ name }) => name === this.imageName);
  }

  isPanelOpen() {
    return this.panelOpen;
  }

  tab() {
    return this.panelTab;
  }

  readonly openImage = (name: string) => {
    const active = document.activeElement;
    this.opener = active instanceof HTMLElement && active.matches(':focus-visible') ? active : undefined;
    this.imageName = name;
    if (this.inPanel) {
      this.panelOpen = true;
      this.panelTab = 'image';
    }
    flushSync(() => this.changes.notify());
    this.viewRef.current?.focus({ preventScroll: true });
  };

  // In the side panel, the image stays in its tab, for when you open the panel again.
  readonly closeImage = () => {
    if (this.inPanel) this.panelOpen = false;
    else this.imageName = undefined;
    flushSync(() => this.changes.notify());
    (this.opener ?? this.promptRef.current)?.focus({ preventScroll: true });
  };

  readonly showPrevious = () => this.step(-1);

  readonly showNext = () => this.step(1);

  readonly removeAttached = () => {
    this.attached = false;
    if (this.image() === undefined) this.panelTab = 'artifacts';
    this.changes.notify();
  };

  readonly togglePanel = () => {
    this.panelOpen = !this.panelOpen;
    this.changes.notify();
  };

  readonly pickTab = (tab: string) => {
    this.panelTab = tab;
    this.changes.notify();
  };

  // Goes to the image that's by this many after the one that's open, if there's one.
  private step(by: number) {
    const next = this.images()[this.position() + by];
    if (!next) return;
    this.imageName = next.name;
    this.changes.notify();
  }
}
