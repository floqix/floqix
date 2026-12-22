// How many commits and pull requests arrived while the side panel was closed, since you
// last had it open (count), on the corner of the panel's button, as VS Code counts what's
// new on a view's icon. Nothing while there are none.
//
// Its look: a 16px round badge, wider for two figures, in the accent blue with a 2px ring
// of the chat's colour that sets it off the button, its figure in 10px semibold white,
// 2px out from the button's top right corner. It grows in from half its size over 200ms
// whenever the count changes. Under reduced motion it shows at once.
interface ButtonCountProps {
  count: number;
}

export function ButtonCount({ count }: ButtonCountProps) {
  if (count === 0) return null;
  return (
    <span
      key={count}
      aria-hidden="true"
      className="pointer-events-none absolute -top-1 -right-1 grid h-4 min-w-4 animate-in place-items-center rounded-full bg-accent-blue px-1 text-micro font-semibold text-on-dark tabular-nums ring-2 ring-background zoom-in-50 duration-200 ease-out motion-reduce:animate-none"
    >
      {count}
    </span>
  );
}
