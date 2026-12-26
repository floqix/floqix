import { AvailableWords } from '../lib/availableWords';
import type { AvailableItem } from '../lib/interfaces/AvailableItem';
import { Attention } from './Attention';

// What the end of an item's row says (see AvailableWords.status): for a server that needs a
// look, its state after its indicator (Attention), and otherwise its detail, such as "5
// tools", or that it's still connecting, in 12px light grey.
interface ItemStatusProps {
  item: AvailableItem;
}

export function ItemStatus({ item }: ItemStatusProps) {
  if (item.state === 'failed' || item.state === 'needs-sign-in') return <Attention state={item.state} words={AvailableWords.status(item)} />;
  return <span className="shrink-0 text-small text-passive tabular-nums">{AvailableWords.status(item)}</span>;
}
