import type { Target } from '../app/interfaces/Target.ts';

// A crop of a screenshot for a component's screenshots/ folder, one way the component can
// look (see "A component's screenshots" in app/ui/CLAUDE.md), as a test asks for it with
// the screenshot it's cut from (see App.screenshot): component, the component's folder
// under app/ui/src/components/, such as 'claude-input/components/text-box', or '' for a
// single-file component's, whose names start with its own; name, the crop's file name
// without .png, for what it shows, such as 'efforts-menu-open'; and of, what it shows on
// the page, such as the component and the menu it has open, which the crop takes in
// whole, with a little around it.
export interface Crop {
  component: string;
  name: string;
  of: Target[];
}

// Where a crop is on its screenshot, once the page has been measured: its box, in the
// page's pixels, which are the screenshot's, or none on a system that doesn't cut crops
// (see ComponentCrops.cutHere), where what it shows may not be there, such as the title
// bar, which only Windows has.
export interface MeasuredCrop {
  component: string;
  name: string;
  box?: Box;
}

export interface Box {
  left: number;
  top: number;
  width: number;
  height: number;
}
