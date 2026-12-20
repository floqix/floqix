import { useEffect, useState } from 'react';
import type { SessionSkill } from '@/lib/bridge';

// The skills on the Skills page, as the add menu lists them for a chat's session (see
// AddMenu and SessionSkill): read for the folder the session works in as the chat opens,
// and again whenever asked, so the list shows what the Skills page has now.
export class SkillLibrary {
  // The skills for the session working in folder: skills, undefined until they're read;
  // failed, whether reading them last failed, which the console says why; and read,
  // which reads them again.
  static useSkillLibrary(folder: string | undefined) {
    const [skills, setSkills] = useState<SessionSkill[]>();
    const [failed, setFailed] = useState(false);

    function read() {
      window.skills
        .forSession(folder)
        .then((list) => {
          setSkills(list);
          setFailed(false);
        })
        .catch((error: unknown) => {
          console.error("Couldn't read the skills:", error);
          setFailed(true);
        });
    }

    useEffect(read, [folder]);
    return { skills, failed, read };
  }
}
