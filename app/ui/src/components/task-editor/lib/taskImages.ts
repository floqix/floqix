import { useState, useSyncExternalStore } from 'react';
import type { SavedPaste, TaskImage } from '../../../lib/bridge.ts';

// What the page shows of a task's images: the images, and why the last files you added
// weren't all taken (problem), or ''.
type ImagesNow = { images: TaskImage[]; problem: string };

// Keeps a copy of an image (see saveTaskImage in FilesBridge).
type SaveImage = (file: File) => Promise<SavedPaste>;

// The images of a task as you add and remove them on its page, which are handed on to be
// kept (onSave) at each change. The app keeps a copy of each image you add (see
// TaskEditor.main.ts), which takes a moment, so what goes on with the task, such as
// creating it, waits for the ones on their way (whenAdded).
//
// Each task's page has one, made by useTaskImages from the images the task opens with,
// with the onSave it opens with, as the page is made afresh for each task (see
// CentrePanel).
export class TaskImages {
  // The kinds of image Claude can see, as a file input takes them.
  static readonly TYPES = ['image/png', 'image/jpeg', 'image/gif', 'image/webp'];

  // The most a task's images hold together, in bytes: as much as goes inside the message
  // that has Claude start on the task (see Attachments.IMAGES_IN_MESSAGE_BYTES in
  // claude-input's lib/attachments/attachments.main.ts), as a session on a host takes no
  // more.
  private static readonly MAX_BYTES = 16 * 1024 * 1024;

  private now: ImagesNow;
  // The files being added, one lot after another, or undefined when none are.
  private adding: Promise<void> | undefined;
  // Whether something waits for them (see whenAdded).
  private awaited = false;
  private discarded = false;
  private readonly onSave: (images: TaskImage[]) => void;
  private readonly listeners = new Set<() => void>();

  constructor(images: TaskImage[], onSave: (images: TaskImage[]) => void) {
    this.now = { images, problem: '' };
    this.onSave = onSave;
  }

  // The images of the page that calls it, made once for it from the task's (images), which
  // draws the page again as they change.
  static useTaskImages(images: TaskImage[] | undefined, onSave: (images: TaskImage[]) => void) {
    const [taskImages] = useState(() => new TaskImages(images ?? [], onSave));
    useSyncExternalStore(taskImages.subscribe, taskImages.getNow);
    return taskImages;
  }

  list() {
    return this.now.images;
  }

  problem() {
    return this.now.problem;
  }

  // Adds the files you pasted, dropped or picked, each kept by save, after those there
  // already. One that isn't an image Claude can see, or that there's no room for, is left
  // out, and problem says so.
  add(files: File[], save: SaveImage) {
    if (files.length === 0) return;
    const adding = (this.adding ?? Promise.resolve()).then(() => this.keep(files, save));
    this.adding = adding;
    void adding.then(() => {
      if (this.adding === adding) this.adding = undefined;
    });
  }

  remove(image: TaskImage) {
    this.change({ images: this.now.images.filter((each) => each !== image), problem: '' });
  }

  // Does action once every image you've added is kept: at once, unless some are still on
  // their way. While one action waits, another does nothing, so a second click on Create
  // task doesn't create a second task.
  whenAdded(action: () => void) {
    if (this.awaited) return;
    if (!this.adding) {
      action();
      return;
    }
    this.awaited = true;
    void this.adding.then(() => {
      this.awaited = false;
      this.whenAdded(action);
    });
  }

  // Drops what's still on its way, as when you cancel a new task.
  discard() {
    this.discarded = true;
  }

  // Keeps each of files that's an image there's room for, and adds them together.
  private async keep(files: File[], save: SaveImage) {
    const isImage = (file: File) => TaskImages.TYPES.includes(file.type);
    const others = files.filter((file) => !isImage(file)).map((file) => file.name);
    const problems = others.length > 0 ? [`Couldn't add ${others.join(', ')}. Add a PNG, JPEG, GIF or WebP image.`] : [];
    const added: TaskImage[] = [];
    for (const file of files.filter(isImage)) {
      const used = [...this.now.images, ...added].reduce((bytes, image) => bytes + image.size, 0);
      if (used + file.size > TaskImages.MAX_BYTES) {
        problems.push(`Couldn't add ${file.name}. A task's images can be 16 MB in all.`);
        continue;
      }
      const saved = await save(file).catch((error: unknown): SavedPaste => ({ error: error instanceof Error ? error.message : String(error) }));
      if (saved.error === undefined) added.push({ name: file.name, size: file.size, path: saved.path });
      else problems.push(`Couldn't add ${file.name}: ${saved.error}.`);
    }
    if (!this.discarded) this.change({ images: [...this.now.images, ...added], problem: problems.join(' ') });
  }

  private change(now: ImagesNow) {
    const changed = now.images.length !== this.now.images.length;
    this.now = now;
    if (changed) this.onSave(now.images);
    for (const listener of this.listeners) listener();
  }

  private readonly subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private readonly getNow = () => this.now;
}
