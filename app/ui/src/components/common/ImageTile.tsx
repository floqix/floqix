import type { ReactNode, Ref } from 'react';

// An image you've added to the message you're writing or to a task (name, and src, its URL), as
// a 56px square thumbnail, cropped to fill the square, with 10px corners and a faint border, and
// empty while there's no URL yet. A click on it opens the image large (onOpen). Keyboard focus
// shows a 2px grey outline 2px out. Screen readers hear "Open" and the image's name.
// children is its remove button (RemoveButton), over its corner.
interface ImageTileProps {
  name: string;
  src?: string;
  onOpen: () => void;
  ref?: Ref<HTMLButtonElement>;
  children?: ReactNode;
}

export function ImageTile({ name, src, onOpen, ref, children }: ImageTileProps) {
  function handleClick() {
    onOpen();
  }

  return (
    <li className="relative size-14 shrink-0 rounded-lg border border-border bg-interactive-hover">
      {/* Inside the border, so its outline starts 3px out to be 2px clear of it. */}
      <button
        ref={ref}
        type="button"
        aria-label={`Open ${name}`}
        title={name}
        disabled={!src}
        onClick={handleClick}
        className="block size-full cursor-zoom-in rounded-[inherit] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring disabled:cursor-default"
      >
        {src && <img src={src} alt="" className="block size-full rounded-[inherit] object-cover" />}
      </button>
      {children}
    </li>
  );
}
