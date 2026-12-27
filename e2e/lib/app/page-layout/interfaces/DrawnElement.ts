// Something the page draws, as a message names it (see PartNames): element is what draws it,
// and text the line of text it is, for one. A PagePart is one, and so is an element that
// nothing shows through, which can be drawn over a part (see PartOverlap).
export interface DrawnElement {
  element: Element;
  text?: Text;
}
