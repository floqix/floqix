import { TaskSkills, type TaskSkillList } from '@/components/task-editor/lib/taskSkills';

// The skills of a demo's task, for the app's own description editor and its list of the
// skills a task names, which read them as they read a real task's: from the demo's task
// (ofTask) rather than from claude, with trying again done by the demo's task too (tryAgain).
export class DemoTaskSkills extends TaskSkills {
  private readonly ofTask: () => TaskSkillList;
  private readonly tryAgain: () => void;

  constructor(ofTask: () => TaskSkillList, tryAgain: () => void) {
    super();
    this.ofTask = ofTask;
    this.tryAgain = tryAgain;
  }

  override readonly list = () => this.ofTask();

  override readonly retry = () => this.tryAgain();

  override known() {
    const list = this.ofTask();
    return Array.isArray(list) ? list : [];
  }
}
