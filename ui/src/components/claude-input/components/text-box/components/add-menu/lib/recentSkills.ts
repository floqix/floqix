// The skills installed lately in any session from the add menu, by their folders, the
// latest first, for its list's Recently used (see SkillList). They're kept in the page's
// localStorage, which lasts from one run of the app to the next, as the permission mode
// last picked is (see PermissionModePicker).
export class RecentSkills {
  private static readonly KEY = 'recent-skills';

  // How many it remembers.
  private static readonly MOST = 10;

  // The skills installed lately, the latest first. What localStorage holds is what
  // remember put there; each entry is still checked.
  static list(): string[] {
    try {
      const saved: unknown = JSON.parse(localStorage.getItem(RecentSkills.KEY) ?? '[]');
      return Array.isArray(saved) ? saved.filter((each): each is string => typeof each === 'string') : [];
    } catch {
      return [];
    }
  }

  // Remembers that the skill in folder was installed just now.
  static remember(folder: string) {
    localStorage.setItem(RecentSkills.KEY, JSON.stringify([folder, ...RecentSkills.list().filter((each) => each !== folder)].slice(0, RecentSkills.MOST)));
  }
}
