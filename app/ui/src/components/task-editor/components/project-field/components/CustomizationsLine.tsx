import { CollapseChevron } from '@/components/common/CollapseChevron';
import type { CustomizationsState } from '../../../lib/customizations-state/customizationsState';
import { LoadingCustomizations } from '../../../lib/customizations-state/loadingCustomizations';
import { ReadCustomizations } from '../../../lib/customizations-state/readCustomizations';
import { CustomizationWords } from '../lib/customizationWords';

// The line beside a task's project that says how many skills, MCP servers and plugins the
// project gives Claude (customizations), such as "4 skills · 2 MCP servers · 1 plugin", as
// the user picked from a design review. Clicking it folds their names away from under the
// project, or brings them back (open), through onToggle. In its place, it says that the
// project has none of its own, that they're loading, or that they couldn't be read, with Try
// again (onRetry).
//
// Its look: 12px grey, at least 28px tall as the project's button is, with the 14px chevron
// of what folds before it, darker on a 4% fill as you point at it; what it says in its place
// in light grey, as the list of the skills the description names says it (see SkillList).
interface CustomizationsLineProps {
  customizations: CustomizationsState;
  open: boolean;
  onToggle: () => void;
  onRetry: () => void;
}

export function CustomizationsLine({ customizations, open, onToggle, onRetry }: CustomizationsLineProps) {
  if (customizations instanceof LoadingCustomizations) return <p className="pl-1 text-small text-passive">Loading…</p>;

  if (!(customizations instanceof ReadCustomizations)) {
    return (
      <p className="pl-1 text-small text-passive">
        Couldn't read its skills, MCP servers and plugins.{' '}
        <button type="button" onClick={onRetry} className="cursor-pointer text-link underline decoration-link-underline underline-offset-2 hover:text-link-hover">
          Try again
        </button>
      </p>
    );
  }

  const counts = CustomizationWords.counts(customizations.project);
  if (counts === '') return <p className="pl-1 text-small text-passive">No skills, MCP servers or plugins of its own</p>;

  return (
    <button
      type="button"
      aria-expanded={open}
      onClick={onToggle}
      className="flex min-h-7 max-w-full cursor-pointer items-center gap-1 rounded-md py-1 pr-2 pl-1 text-left text-small text-muted-foreground outline-none hover:bg-interactive-hover hover:text-foreground focus-visible:bg-interactive-hover focus-visible:text-foreground"
    >
      <CollapseChevron open={open} animated />
      {counts}
    </button>
  );
}
