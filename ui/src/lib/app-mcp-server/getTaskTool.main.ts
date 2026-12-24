// Runs in the main process (see the top of main.ts), and in the tests, as it needs no
// Electron: the tool of the app's own MCP server (see AppMcpServer in
// appMcpServer.main.ts) that the Claude of a session working on a task reads the task
// with, so it knows where the task stands, and what it asks, as you last changed them.
import fs from 'node:fs';
import type { Task } from '../bridge.ts';
import { ImageKinds } from '../imageKinds.main.ts';
import { SessionTask } from '../sessionTask.main.ts';
import { TaskFields } from '../taskFields.ts';
import type { AppMcpTool } from './AppMcpTool.main.ts';

export class GetTaskTool implements AppMcpTool {
  // The tool, as the server names it.
  static readonly NAME = 'get_task';

  // The tool, as the server gives it to claude (see ReportArtifactTool, whose _meta says
  // why it's loaded from the start).
  private static readonly DEFINITION = {
    name: GetTaskTool.NAME,
    annotations: { title: 'Read the task', readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false },
    _meta: { 'anthropic/alwaysLoad': true },
    description:
      "Reads the task this session works on, as the user's Tasks page in Floqix has it now: its ID, name, status, priority, project, description and images. The user can change any of them while you work, so read it again whenever you need to know where the task stands or what it asks.",
    inputSchema: { type: 'object', properties: {} },
  };

  readonly name = GetTaskTool.NAME;
  readonly definition = GetTaskTool.DEFINITION;
  private readonly task: SessionTask;

  // The tool for a session that works on task.
  constructor(task: SessionTask) {
    this.task = task;
  }

  // The task as it is now, a field to a line, by the names the Tasks page shows, and then
  // its description, with the images you added to it, if any.
  call() {
    const task = this.task.now();
    if (!task) return { text: SessionTask.GONE, isError: true };
    const fields = [
      `${TaskFields.displayId(task)}: ${task.name.trim() || 'New task'}`,
      `Status: ${TaskFields.statusLabel(task.status)}`,
      `Priority: ${TaskFields.priorityLabel(task.priority)}`,
      `Project: ${this.task.projectName()}`,
    ];
    const text = `${fields.join('\n')}\n\n${task.description.trim() || 'It has no description.'}`;
    const images = GetTaskTool.imagesOf(task);
    return images.length > 0 ? { text, images } : { text };
  }

  // The images you added to task, as an MCP tool gives Claude images: each one's bytes in
  // base64, and its type. One that has gone from the app's data folder is left out.
  private static imagesOf(task: Task) {
    return (task.images ?? []).flatMap(({ path }) => {
      try {
        const bytes = fs.readFileSync(path);
        const kind = ImageKinds.ofBytes(bytes);
        return kind ? [{ data: bytes.toString('base64'), mimeType: kind.type }] : [];
      } catch {
        return [];
      }
    });
  }
}
