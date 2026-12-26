import { Copy } from 'lucide-react';
import { IconButton } from '@/components/common/IconButton';
import type { DemoEvent } from '../lib/interfaces/DemoEvent';
import { MetadataJson } from '../lib/metadataJson';

// The box's fill, by what it's on: grey on the white of a card, white on the grey of a panel.
const FILLS = { card: 'bg-background', panel: 'bg-card' };

// An event's metadata as JSON with a line to each field, in a box as a command's output has in a
// chat, with a button that copies it. The fields' names are grey, so the values stand out. A line
// too long for the box wraps.
interface MetadataBoxProps {
  metadata: DemoEvent['metadata'];
  on: keyof typeof FILLS;
  onCopy: () => void;
}

export function MetadataBox({ metadata, on, onCopy }: MetadataBoxProps) {
  function handleCopy() {
    onCopy();
  }

  return (
    <div className={`relative rounded-md border border-border py-2 pr-9 pl-3 ${FILLS[on]}`}>
      <pre className="font-mono text-small-code break-words whitespace-pre-wrap text-foreground">
        {MetadataJson.lines(metadata).map(({ indent, name, rest }, index) => (
          <span key={index} className="block">
            {indent}
            <span className="text-muted-foreground">{name}</span>
            {rest}
          </span>
        ))}
      </pre>
      <span className="absolute top-1.5 right-1.5">
        <IconButton label="Copy metadata as JSON" tooltip="Copy as JSON" onClick={handleCopy}>
          <Copy size={14} strokeWidth={1.5} aria-hidden="true" />
        </IconButton>
      </span>
    </div>
  );
}
