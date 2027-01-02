import { useLayoutEffect, useState } from 'react';
import { ChangeNotifier } from '@/lib/changeNotifier';
import type { ChatImage } from '@/pages/image-viewer-review/lib/interfaces/ChatImage';
import type { Padding } from '@/pages/image-viewer-review/lib/interfaces/Padding';

// How large an image is in the box it scrolls in, and which part of it shows. It fits the box until
// you zoom in: as large as shows whole, but never over its own size, or when it's so tall that it'd
// be too narrow to read, as wide as fits. Zooming keeps the point you zoom at where it is.
export class ImageZoom {
  // The levels that zoomIn and zoomOut go through, as a browser's do.
  private static readonly LEVELS = [0.1, 0.25, 0.33, 0.5, 0.67, 1, 1.5, 2, 3, 4, 6, 8];
  private static readonly MOST = 8;

  // How many times as tall as it's wide an image is to be as wide as fits rather than whole.
  private static readonly SCROLLS_OVER = 2.5;

  // An image that fits at this or more is near enough its own size that a click goes to twice it.
  private static readonly NEAR_ACTUAL = 0.9;

  // How far one turn of the wheel can count, so that a mouse's notch, which turns it much further
  // than a pinch on a trackpad does, zooms by about a quarter.
  private static readonly MOST_TURN = 25;

  private readonly changes = new ChangeNotifier();
  private readonly padding: Padding;
  private image: ChatImage;
  private box?: HTMLElement;
  // What the box has for the image, within the padding, in px.
  private room = { width: 0, height: 0 };
  // How large the image is once you've zoomed in, 1 being its own size.
  private level?: number;
  // The point that stays where it is as the zoom changes: how far across and down the image it is,
  // from 0 to 1, and where in the window.
  private held?: { across: number; down: number; x: number; y: number };

  private constructor(image: ChatImage, padding: Padding) {
    this.image = image;
    this.padding = padding;
  }

  static useImageZoom(image: ChatImage, padding: Padding) {
    const [zoom] = useState(() => new ImageZoom(image, padding));
    ChangeNotifier.useChanges(zoom.changes);
    useLayoutEffect(() => zoom.show(image), [zoom, image]);
    useLayoutEffect(() => zoom.keepHeldPoint());
    return zoom;
  }

  // The box's ref. Pinching on a trackpad comes as the wheel with Ctrl held, as does the wheel with
  // Ctrl itself, and React can't keep either from zooming the page.
  readonly boxRef = (box: HTMLElement | null) => {
    if (!box) return;
    const observer = new ResizeObserver(() => this.measure());
    this.box = box;
    this.measure();
    observer.observe(box);
    box.addEventListener('wheel', this.handleWheel, { passive: false });
    return () => {
      observer.disconnect();
      box.removeEventListener('wheel', this.handleWheel);
      this.box = undefined;
    };
  };

  // How large the image is now, in px.
  size() {
    const scale = this.scale();
    return { width: Math.floor(this.image.width * scale), height: Math.floor(this.image.height * scale) };
  }

  percent() {
    return `${Math.round(this.scale() * 100)}%`;
  }

  // What a click on the image, or on the percentage, goes to, such as 100%.
  clickedPercent() {
    return `${Math.round((this.isFitted() ? this.closeUp() : this.fit()) * 100)}%`;
  }

  isFitted() {
    return this.scale() === this.fit();
  }

  canZoomIn() {
    return this.scale() < ImageZoom.MOST;
  }

  // Whether the image is wider than its box, so that it scrolls sideways.
  isWiderThanBox() {
    return this.size().width > this.room.width;
  }

  readonly zoomIn = () => {
    const scale = this.scale();
    this.zoomTo(ImageZoom.LEVELS.find((level) => level > scale * 1.1) ?? ImageZoom.MOST);
  };

  readonly zoomOut = () => {
    const scale = this.scale();
    this.zoomTo(ImageZoom.LEVELS.findLast((level) => level < scale / 1.1) ?? 0);
  };

  readonly fitAgain = () => this.zoomTo(0);

  // Goes close up, at a point in the window when there's one, or back to where the image fits.
  toggle(at?: { x: number; y: number }) {
    this.zoomTo(this.isFitted() ? this.closeUp() : 0, at);
  }

  scrollBy(across: number, down: number) {
    this.box?.scrollBy(across, down);
  }

  // An image of the same size takes the zoom and the place of the one before it, so that going from
  // one to the other shows what differs. Any other starts where it fits, at its top.
  private show(image: ChatImage) {
    if (image === this.image) return;
    const alike = image.width === this.image.width && image.height === this.image.height;
    this.image = image;
    if (!alike) {
      this.level = undefined;
      this.box?.scrollTo(0, 0);
    }
    this.changes.notify();
  }

  private scale() {
    return Math.max(this.fit(), this.level ?? 0);
  }

  private fit() {
    const { width, height } = this.image;
    const wide = Math.min(1, this.room.width / width);
    return height > width * ImageZoom.SCROLLS_OVER ? wide : Math.min(wide, this.room.height / height);
  }

  private closeUp() {
    return this.fit() < ImageZoom.NEAR_ACTUAL ? 1 : 2;
  }

  // At a point in the window (at), or else at the middle of the box.
  private zoomTo(level: number, at?: { x: number; y: number }) {
    const picture = this.box?.querySelector('img')?.getBoundingClientRect();
    if (!this.box || !picture) return;
    const box = this.box.getBoundingClientRect();
    const { x, y } = at ?? { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    const within = (part: number) => Math.min(1, Math.max(0, part));
    this.held = { x, y, across: within((x - picture.left) / picture.width), down: within((y - picture.top) / picture.height) };
    this.level = level > this.fit() ? Math.min(ImageZoom.MOST, level) : undefined;
    this.changes.notify();
  }

  private keepHeldPoint() {
    const picture = this.box?.querySelector('img')?.getBoundingClientRect();
    if (!this.box || !picture || !this.held) return;
    const { across, down, x, y } = this.held;
    this.held = undefined;
    this.box.scrollBy(picture.left + across * picture.width - x, picture.top + down * picture.height - y);
  }

  private measure() {
    if (!this.box) return;
    const width = Math.max(0, this.box.clientWidth - this.padding.side * 2);
    const height = Math.max(0, this.box.clientHeight - this.padding.top - this.padding.bottom);
    if (width === this.room.width && height === this.room.height) return;
    this.room = { width, height };
    this.changes.notify();
  }

  // To a thousandth, so that turning the wheel back takes the image back to the size it had, such as
  // its own.
  private readonly handleWheel = (event: WheelEvent) => {
    if (!event.ctrlKey && !event.metaKey) return;
    event.preventDefault();
    const turn = Math.min(ImageZoom.MOST_TURN, Math.max(-ImageZoom.MOST_TURN, event.deltaY));
    const level = Math.round(this.scale() * Math.exp(-turn / 100) * 1000) / 1000;
    this.zoomTo(level, { x: event.clientX, y: event.clientY });
  };
}
