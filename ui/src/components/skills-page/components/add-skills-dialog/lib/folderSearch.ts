import { useEffect, useState } from 'react';
import type { SkillSearch } from '@/lib/bridge';

// The Add skills dialog's search of a folder for skills, which the main process runs (see
// SkillFolders.searchForSkills in skillFolders.main.ts).
export class FolderSearch {
  // The search of folder, started as the dialog that calls it opens: what it found
  // (search), undefined until it's done, and whether it failed (failed). An answer that
  // comes once the dialog has gone is passed over.
  static useFolderSearch(folder: string) {
    const [search, setSearch] = useState<SkillSearch | undefined>(undefined);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
      let current = true;
      window.skills
        .search(folder)
        .then((result) => {
          if (current) setSearch(result);
        })
        .catch((error: unknown) => {
          console.error("Couldn't search for skills:", error);
          if (current) setFailed(true);
        });
      return () => {
        current = false;
      };
    }, [folder]);

    return { search, failed };
  }
}
