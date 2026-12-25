// What the keys do in a menu of commands, in its last line, over a hairline.
export function KeyHints() {
  return (
    <p className="mt-1 flex flex-wrap gap-x-3 border-t border-border px-2 pt-1.5 pb-0.5 text-small text-passive">
      <span>↑↓ to move</span>
      <span>Tab to complete</span>
      <span>Enter to run</span>
      <span>Esc to close</span>
    </p>
  );
}
