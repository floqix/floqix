// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: what Claude asks UpdateTaskTool to change of a task, as it gave it, checked, and
// what that changes of the task as it is.
import type { Task } from '../../bridge.ts';
import type { ClaudeTaskChanges } from '../../savedTasks.main.ts';
import { TaskPriorities } from '../../task-priority/taskPriorities.ts';
import type { ProjectFinder } from '../projectFinder.main.ts';
import { SetTaskStatusTool } from '../setTaskStatusTool.main.ts';
import { TaskName } from '../taskName.main.ts';
import { ToolInput } from '../toolInput.main.ts';

export class TaskUpdate {
  // The priorities Claude may give, by the names the Tasks page shows.
  static readonly PRIORITIES = TaskPriorities.ALL.map(({ label }) => label);

  // Each field that Claude gave, or undefined for one that stays as it is.
  private readonly name: TaskName | undefined;
  private readonly description: string | undefined;
  private readonly priority: string | undefined;
  private readonly project: string | undefined;
  private readonly projects: ProjectFinder;

  // The update that input asks for, the tool's arguments as Claude wrote them, which names a
  // project that projects finds.
  constructor(input: unknown, projects: ProjectFinder) {
    const given = new ToolInput(input);
    const name = given.textOrEmpty('name');
    this.name = name === undefined ? undefined : new TaskName(name);
    this.description = given.textOrEmpty('description');
    this.priority = given.text('priority');
    this.project = given.text('project');
    this.projects = projects;
  }

  // What's wrong with it, as Claude is told, or undefined when nothing is.
  problem() {
    if ([this.name, this.description, this.priority, this.project].every((field) => field === undefined)) {
      return `Give what to change: name, description, priority or project. ${SetTaskStatusTool.NAME} sets a task's status.`;
    }
    if (this.priority !== undefined && !this.priorityValue()) return `priority must be one of ${TaskUpdate.PRIORITIES.join(', ')}.`;
    if (this.project !== undefined && !this.projects.find(this.project)) return this.projects.notFound(this.project);
    return this.name?.problem();
  }

  // What it changes of task: each field that Claude gave another value than it has, as it is
  // from then on.
  changesTo(task: Task): ClaudeTaskChanges {
    const changes: ClaudeTaskChanges = {};
    const priority = this.priorityValue();
    const project = this.project === undefined ? undefined : this.projects.find(this.project);
    if (this.name !== undefined && this.name.value !== task.name.trim()) changes.name = this.name.value;
    if (this.description !== undefined && this.description !== task.description.trim()) changes.description = this.description;
    if (priority !== undefined && priority !== task.priority) changes.priority = priority;
    if (project !== undefined && project.id !== task.projectId) changes.projectId = project.id;
    return changes;
  }

  // The priority Claude gave, as a task has it, or undefined when there's none by that name.
  private priorityValue() {
    return TaskPriorities.ALL.find(({ label }) => label === this.priority)?.text;
  }
}
