// The thin line that sets an open commit's actions apart from the arrows before them, in
// the top row of its view: 16px tall, with 4px more on each side than the icons have.
export function ActionsDivider() {
  return <span aria-hidden="true" className="mx-1 h-4 w-px shrink-0 bg-border" />;
}
