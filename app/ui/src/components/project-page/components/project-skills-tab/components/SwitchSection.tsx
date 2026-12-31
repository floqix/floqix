import type { ReactNode } from 'react';
import { CardSection } from '@/components/common/CardSection';

// A kind of thing that a project's page has switches for (title), such as MCP servers, with how many
// of them are on (count), and a row for each (children; see SwitchRow), or what stands in place of
// them (said), as while claude is asked which there are.
//
// Its look is a card of the app's pages (CardSection), its rows parted by hairlines, with the count
// in 12px grey at the end of the heading's line.
interface SwitchSectionProps {
  title: string;
  count: string;
  said?: string;
  children: ReactNode;
}

export function SwitchSection({ title, count, said, children }: SwitchSectionProps) {
  if (said) {
    return (
      <CardSection title={title}>
        <p className="px-4 py-2.5 text-control text-pretty wrap-anywhere text-muted-foreground">{said}</p>
      </CardSection>
    );
  }

  return (
    <CardSection title={title} action={<span className="text-small text-muted-foreground tabular-nums">{count}</span>}>
      <ul className="flex flex-col divide-y divide-border">{children}</ul>
    </CardSection>
  );
}
