import type { ReactNode } from 'react';
import type { ProjectDraft } from '../lib/projectDraft';
import { AdvancedField } from './AdvancedField';
import { FolderField } from './FolderField';
import { NameField } from './NameField';

// A project's fields in a dialog, as New project and Project settings have them now: Name, Folder,
// and the Advanced section, with what an option adds between the last two (children).
interface ProjectFieldsProps {
  draft: ProjectDraft;
  children?: ReactNode;
}

export function ProjectFields({ draft, children }: ProjectFieldsProps) {
  return (
    <>
      <NameField draft={draft} />
      <FolderField draft={draft} />
      {children}
      <AdvancedField draft={draft} />
    </>
  );
}
