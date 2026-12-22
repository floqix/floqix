import { GitCommit, GitPullRequest, PanelRight } from '@mynaui/icons-react';
import type { ReportedArtifact } from '@/lib/bridge';
import { ArtifactWords } from '../lib/artifactWords';

// A commit or pull request Claude reported (artifact), on a line of its own in the
// conversation in place of its report_artifact step, as a file it changed has one (see
// WriteStep): a 12px mark, the commit icon in the chat's grey or the pull request icon in
// GitHub's green, what Claude did in the grey, "Committed" or "Opened pull request", the
// hash in mono or the number, and the title, cut short to the line, a little darker; at
// its end, the side panel's icon in the lighter grey, which says where it goes. The line
// shows it in the side panel (onShow), and its grey darkens while you point at it;
// keyboard focus shows a 2px grey outline 2px out.
interface ArtifactLineProps {
  artifact: ReportedArtifact;
  onShow: () => void;
}

export function ArtifactLine({ artifact, onShow }: ArtifactLineProps) {
  const commit = artifact.kind === 'commit';
  const Icon = commit ? GitCommit : GitPullRequest;

  function handleClick() {
    onShow();
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      title="Show in the side panel"
      className="group/line flex w-full min-w-0 cursor-pointer items-center gap-2 rounded-sm py-0.5 pr-1 text-left outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <Icon
        size={12}
        stroke={2}
        aria-hidden="true"
        className={`shrink-0 ${commit ? 'text-chat-muted group-hover/line:text-foreground' : 'text-success'}`}
      />
      <span className="flex min-w-0 flex-1 items-center gap-1 text-small">
        <span className="shrink-0 text-chat-muted group-hover/line:text-foreground">{ArtifactWords.verb(artifact)}</span>{' '}
        <span className={`shrink-0 text-step-target group-hover/line:text-foreground ${commit ? 'font-mono' : ''}`}>
          {ArtifactWords.name(artifact)}
        </span>{' '}
        <span className="min-w-0 truncate text-step-target group-hover/line:text-foreground">{artifact.title}</span>
      </span>
      <PanelRight size={12} aria-hidden="true" className="shrink-0 text-chat-passive group-hover/line:text-foreground" />
    </button>
  );
}
