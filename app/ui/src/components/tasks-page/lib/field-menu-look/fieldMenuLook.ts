// How the button that opens a FieldMenu looks (its look): a cell of a row, quiet until you
// point at it, as Jira's list edits a field in its cell (CellFieldMenuLook); a toolbar's
// button, with a grey fill (ToolbarFieldMenuLook); or the end of a split button, whose fill
// it shares, an arrow in 20px that darkens on its own (SplitFieldMenuLook). Each carries
// the button's classes, written out in full, as Tailwind only finds those. FieldMenuLooks
// has one of each.
export abstract class FieldMenuLook {
  abstract readonly className: string;
}
