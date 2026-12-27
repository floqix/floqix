import { FieldMenuLook } from './fieldMenuLook';

// The end of a split button, such as the arrow at the end of Start in a task's Status
// cell: an arrow in 20px that shares the button's fill, and darkens on its own while you
// point at it.
export class SplitFieldMenuLook extends FieldMenuLook {
  readonly className =
    'flex h-6 w-5 shrink-0 cursor-pointer items-center justify-center rounded-r-md text-muted-foreground outline-none hover:bg-interactive-active hover:text-foreground focus-visible:bg-interactive-active data-[state=open]:bg-interactive-active data-[state=open]:text-foreground';
}
