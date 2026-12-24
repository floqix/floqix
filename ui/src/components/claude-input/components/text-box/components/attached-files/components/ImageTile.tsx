import type { ReactNode } from 'react';

// An image attached to the message you're writing (name, and src, its URL): a 56px square
// thumbnail of it, cropped to fill the square, with 10px corners and a faint border.
// children is its remove button.
interface ImageTileProps {
  name: string;
  src: string;
  children?: ReactNode;
}

export function ImageTile({ name, src, children }: ImageTileProps) {
  return (
    <li
      title={name}
      className="relative size-14 shrink-0 rounded-lg border border-border bg-interactive-hover"
    >
      <img src={src} alt={name} className="block size-full rounded-[inherit] object-cover" />
      {children}
    </li>
  );
}
