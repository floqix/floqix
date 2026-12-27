import { CopyButton } from '@/components/common/copy-button/CopyButton';
import type { BusEventListing } from '@/lib/bridge';
import { MetadataJson } from '../lib/metadataJson';

// An event's metadata as JSON with a line to each field, in a box as a command's output has in a
// chat, with a button that copies it. The fields' names are grey, so the values stand out. A line
// too long for the box wraps.
interface MetadataBoxProps {
  metadata: BusEventListing['metadata'];
}

export function MetadataBox({ metadata }: MetadataBoxProps) {
  return (
    <div className="relative rounded-md border border-border bg-card py-2 pr-9 pl-3">
      <pre className="font-mono text-small-code break-words whitespace-pre-wrap text-foreground">
        {MetadataJson.lines(metadata).map(({ indent, name, rest }, index) => (
          <span key={index} className="block">
            {indent}
            <span className="text-muted-foreground">{name}</span>
            {rest}
          </span>
        ))}
      </pre>
      <span className="absolute top-1 right-1">
        <CopyButton text={MetadataJson.text(metadata)} label="Copy metadata as JSON" />
      </span>
    </div>
  );
}
