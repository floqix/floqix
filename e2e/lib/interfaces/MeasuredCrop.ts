import type { PageBox } from './PageBox.ts';

// A crop that a test asked for (see Crop), once the page has been measured: where it is on its
// screenshot (box), or none on a system that doesn't cut crops (see Screenshots.cutsCrops), where
// what it shows may not be there, such as the title bar, which only Windows has.
export interface MeasuredCrop {
  component: string;
  name: string;
  box?: PageBox;
}
