import type { CustomizationKind } from '../lib/customization-kind/customizationKind';
import { CustomizationKinds } from '../lib/customization-kind/customizationKinds';

// What a search that finds nothing says (query), over one kind of thing, or over all of them.
interface NoMatchProps {
  query: string;
  kind?: CustomizationKind;
}

export function NoMatch({ query, kind = CustomizationKinds.SKILL }: NoMatchProps) {
  return (
    <p role="status" className="px-3 py-6 text-center text-control [overflow-wrap:anywhere] text-muted-foreground">
      No {kind.one}s match “{query.trim()}”.
    </p>
  );
}
