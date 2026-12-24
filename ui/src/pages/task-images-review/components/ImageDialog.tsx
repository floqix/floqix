import { Dialog } from '@/components/common/dialog/Dialog';
import type { DemoImage } from '../lib/interfaces/DemoImage';

// An image at a size you can read it at, in the app's wide dialog, while there is one.
interface ImageDialogProps {
  image: DemoImage | undefined;
  onClose: () => void;
}

export function ImageDialog({ image, onClose }: ImageDialogProps) {
  if (!image) return null;
  return (
    <Dialog open onOpenChange={onClose} title={image.name} wide>
      <div className="min-h-0 overflow-y-auto px-5 pb-5">
        <img src={image.src} alt={image.name} className="block w-full rounded-md border border-border" />
      </div>
    </Dialog>
  );
}
