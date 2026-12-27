import { CellFieldMenuLook } from './cellFieldMenuLook';
import type { FieldMenuLook } from './fieldMenuLook';
import { SplitFieldMenuLook } from './splitFieldMenuLook';
import { ToolbarFieldMenuLook } from './toolbarFieldMenuLook';

// One of each FieldMenuLook, for what draws a FieldMenu to name how its button looks, as in
// <FieldMenu look={FieldMenuLooks.CELL}>.
export class FieldMenuLooks {
  static readonly CELL: FieldMenuLook = new CellFieldMenuLook();
  static readonly TOOLBAR: FieldMenuLook = new ToolbarFieldMenuLook();
  static readonly SPLIT: FieldMenuLook = new SplitFieldMenuLook();
}
