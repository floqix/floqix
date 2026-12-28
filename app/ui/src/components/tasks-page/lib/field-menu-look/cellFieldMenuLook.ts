import { FieldMenuLook } from './fieldMenuLook';

// A cell of a row, such as a task's priority in the Tasks page's table: 28px tall, and
// quiet until you point at it, as Jira's list edits a field in its cell.
export class CellFieldMenuLook extends FieldMenuLook {
  readonly className =
    'flex h-7 max-w-full min-w-0 cursor-pointer items-center gap-1.5 rounded-md px-1.5 text-small text-foreground outline-none hover:bg-interactive-hover focus-visible:bg-interactive-hover data-[state=open]:bg-interactive-active';
}
