import { useRef } from 'react';
import { ProjectAdvancedSection } from '@/components/project-advanced-section/ProjectAdvancedSection';
import type { LimitDraft } from '@/components/project-advanced-section/lib/limitDraft';
import type { ProjectDraft } from '../lib/projectDraft';

// A project's Advanced settings, the app's own section, with what's filled in of them (draft).
interface AdvancedFieldProps {
  draft: ProjectDraft;
}

export function AdvancedField({ draft }: AdvancedFieldProps) {
  const numberRef = useRef<HTMLInputElement>(null);

  function handleToggle() {
    draft.toggleAdvanced();
  }

  function handleLimitChange(limit: LimitDraft) {
    draft.setLimit(limit);
  }

  return (
    <ProjectAdvancedSection
      open={draft.advancedOpen()}
      limit={draft.limit()}
      wrong={draft.problems().limit === true}
      numberRef={numberRef}
      onToggle={handleToggle}
      onLimitChange={handleLimitChange}
    />
  );
}
