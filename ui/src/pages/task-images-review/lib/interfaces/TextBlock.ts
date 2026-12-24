import type { DemoImage } from './DemoImage';

// A piece of a description with images in its text: some text, or an image between two
// pieces of text.
export interface TextBlock {
  id: number;
  text: string;
  image?: DemoImage;
}
