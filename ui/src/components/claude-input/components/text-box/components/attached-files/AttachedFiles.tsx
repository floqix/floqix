import { useEffect, useRef } from 'react';
import type { AttachedFile } from '@/lib/interfaces/AttachedFile';
import { FileCard } from './components/FileCard';
import { ImageTile } from './components/ImageTile';
import { RemoveButton } from './components/RemoveButton';

// The files attached to the message you're writing, in a row above the text: an image
// as a 56px square of itself (ImageTile), any other file as a card with its name, type
// and size (FileCard), 8px apart, each with a button in its corner that takes it off the
// message (RemoveButton, which calls onRemove with the file's id). Each file is
// { id, name, size, preview }, where preview is an image's picture.
//
// The row starts 12px in from the box's corner. A long row scrolls sideways, without a
// scrollbar, and moves to its end when a file is added, so the new one shows. The space
// around it leaves room for the corner buttons and their focus rings.
interface AttachedFilesProps {
  files: AttachedFile[];
  onRemove: (id: string) => void;
}

export function AttachedFiles({ files, onRemove }: AttachedFilesProps) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const shown = useRef(files.length);

  useEffect(() => {
    const added = files.length > shown.current;
    shown.current = files.length;
    const scroller = scrollerRef.current;
    if (added && scroller) scroller.scrollLeft = scroller.scrollWidth;
  }, [files.length]);

  return (
    <div className="px-3 pt-3">
      <div
        ref={scrollerRef}
        className="-mt-1 -mr-1 -mb-0.5 -ml-0.5 overflow-x-auto overflow-y-hidden overscroll-x-contain p-0.5 pt-2.5 pr-2.5 [scrollbar-width:none] motion-safe:scroll-smooth"
      >
        <ul aria-label="Attached files" className="flex w-max items-start gap-2">
          {files.map((file) => {
            const remove = <RemoveButton name={file.name} onRemove={() => onRemove(file.id)} />;
            return file.preview ? (
              <ImageTile key={file.id} name={file.name} src={file.preview}>
                {remove}
              </ImageTile>
            ) : (
              <FileCard key={file.id} name={file.name} size={file.size}>
                {remove}
              </FileCard>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
