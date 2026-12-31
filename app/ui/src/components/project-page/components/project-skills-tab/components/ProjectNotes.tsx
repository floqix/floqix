import { WifiOff } from '@mynaui/icons-react';
import { ProjectSkillsWords } from '../lib/projectSkillsWords';

// What there is to say of a project's skills beyond their switches, under them: that its host is
// offline, and what comes of a change meanwhile (offlineHost, the host's name while it is), and which
// skills the project has of its own (own, in words; see ProjectSkillsWords.own).
//
// Its look: 12px grey, a line for each, the first after a faint 14px icon.
interface ProjectNotesProps {
  offlineHost?: string;
  own: string;
}

export function ProjectNotes({ offlineHost, own }: ProjectNotesProps) {
  if (offlineHost === undefined && own === '') return null;

  return (
    <div className="flex flex-col gap-1 text-small-relaxed text-pretty wrap-anywhere text-muted-foreground">
      {offlineHost !== undefined && (
        <p className="flex gap-1.5">
          <span className="flex h-[1lh] items-center">
            <WifiOff size={14} aria-hidden="true" className="shrink-0 text-passive" />
          </span>
          {ProjectSkillsWords.offline(offlineHost)}
        </p>
      )}
      {own && <p>{own}</p>}
    </div>
  );
}
