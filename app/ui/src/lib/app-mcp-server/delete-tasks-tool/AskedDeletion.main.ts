import type { Task } from '../../bridge.ts';

// What Claude asks DeleteTasksTool to delete: the tasks (tasks), or, with none, what's wrong
// with how it asked (problem).
export interface AskedDeletion {
  tasks: Task[];
  problem?: string;
}
