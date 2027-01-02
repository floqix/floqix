import { ImageTile } from '@/components/common/ImageTile';
import { RemoveButton } from '@/components/common/RemoveButton';
import type { AttachedFile } from '@/lib/interfaces/AttachedFile';
import { FileCard } from './components/FileCard';
import { FileRowScroll } from './lib/fileRowScroll';

// The files attached to the message you're writing, in a row above the text: an image
// as a 56px square of itself (ImageTile), which a click opens large, through onOpenImage,
// with its name and URL, and any other file as a card with its name, type and size
// (FileCard), 8px apart, each with a button in its corner that takes it off the message
// (RemoveButton, which calls onRemove with the file's id). Each file is
// { id, name, size, preview }, where preview is an image's URL.
//
// The row starts 12px in from the box's corner. A long row scrolls sideways, without a
// scrollbar, and moves to its end when a file is added, so the new one shows. The space
// around it leaves room for the corner buttons, and for their focus rings and the images'.
interface AttachedFilesProps {
  files: AttachedFile[];
  onOpenImage: (name: string, url: string) => void;
  onRemove: (id: string) => void;
}

export function AttachedFiles({ files, onOpenImage, onRemove }: AttachedFilesProps) {
  // The row moves to its end when a file is added (see FileRowScroll).
  const scrollerRef = FileRowScroll.useNewestInView(files.length);

  return (
    <div className="px-3 pt-3">
      <div
        ref={scrollerRef}
        className="-m-1 overflow-x-auto overflow-y-hidden overscroll-x-contain p-1 pt-2.5 pr-2.5 [scrollbar-width:none] motion-safe:scroll-smooth"
      >
        <ul aria-label="Attached files" className="flex w-max items-start gap-2">
          {files.map((file) => {
            const { preview } = file;
            const remove = <RemoveButton name={file.name} onRemove={() => onRemove(file.id)} />;
            return preview ? (
              <ImageTile key={file.id} name={file.name} src={preview} onOpen={() => onOpenImage(file.name, preview)}>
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
