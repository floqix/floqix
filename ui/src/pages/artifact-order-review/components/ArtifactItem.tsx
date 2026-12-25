import { GitPullRequest, Layout } from '@mynaui/icons-react';
import { ArrivalGlow } from '@/components/common/ArrivalGlow';
import type { DemoArtifact } from '../lib/demoArtifact';

// An artifact (artifact) as the side panel draws it today, a preview and a pull request
// on a card and a commit on a line, with when it was made as the option writes it (time),
// and when a preview was last changed (edited), once it has been.
interface ArtifactItemProps {
  artifact: DemoArtifact;
  time: string;
  edited: string | undefined;
}

export function ArtifactItem({ artifact, time, edited }: ArtifactItemProps) {
  const { kind, title, detail, arrived } = artifact;

  if (kind === 'commit') {
    return (
      <div className="relative flex h-8 items-center gap-2.5 rounded-lg px-2">
        {arrived ? <ArrivalGlow /> : null}
        <span className="shrink-0 font-mono text-caption text-muted-foreground">{detail}</span>
        <span className="min-w-0 flex-1 truncate text-control text-foreground">{title}</span>
        <span className="shrink-0 text-caption text-muted-foreground tabular-nums">{time}</span>
      </div>
    );
  }

  return (
    <div className="flex gap-3 rounded-[10px] border border-border bg-card p-3">
      {kind === 'preview' ? (
        <div className="flex h-[70px] w-[112px] shrink-0 items-center justify-center rounded-md border border-border bg-background">
          <Layout size={16} aria-hidden="true" className="text-passive" />
        </div>
      ) : (
        <GitPullRequest size={16} aria-hidden="true" className={`mt-0.5 shrink-0 ${detail.endsWith('Draft') ? 'text-muted-foreground' : 'text-success'}`} />
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="line-clamp-2 text-control font-medium wrap-break-word text-foreground">{title}</p>
        <p className="text-caption text-muted-foreground tabular-nums">
          {time}
          {edited ? ` · Edited ${edited}` : ''}
        </p>
        <p className="truncate text-caption text-muted-foreground">{detail}</p>
      </div>
    </div>
  );
}
