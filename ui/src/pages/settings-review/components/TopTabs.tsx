// The Settings tabs across the top, with Updates, the only one so far, selected: drawn as
// the Add a host popup's tabs are, a grey track with 28px tabs of 13px medium text, the
// selected one white and raised. More tabs join the row as Settings grows.
export function TopTabs() {
  return (
    <nav aria-label="Settings" className="flex w-fit gap-0.5 rounded-lg bg-secondary p-0.5">
      <span
        aria-current="page"
        className="flex h-7 items-center rounded-md bg-card px-3 text-control font-medium text-foreground shadow-elevation-sm"
      >
        Updates
      </span>
    </nav>
  );
}
