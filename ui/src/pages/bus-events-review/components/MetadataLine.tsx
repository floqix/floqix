import { Fragment } from 'react';
import type { DemoEvent } from '../lib/interfaces/DemoEvent';
import { MetadataJson } from '../lib/metadataJson';

// An event's metadata as JSON that runs on along a line, under its row in option A's table. It wraps
// between its fields, and inside one only when that alone is longer than a line. The fields' names
// are grey, so the values stand out.
interface MetadataLineProps {
  metadata: DemoEvent['metadata'];
}

export function MetadataLine({ metadata }: MetadataLineProps) {
  return (
    <code className="block font-mono text-small text-foreground">
      <span className="sr-only">Metadata: </span>
      {MetadataJson.fields(metadata).map(({ name, value }, index, all) => (
        <Fragment key={name}>
          <span className="inline-block max-w-full break-words">
            {index === 0 && '{'}
            <span className="text-muted-foreground">{name}</span> {value}
            {index === all.length - 1 && '}'}
          </span>{' '}
        </Fragment>
      ))}
    </code>
  );
}
