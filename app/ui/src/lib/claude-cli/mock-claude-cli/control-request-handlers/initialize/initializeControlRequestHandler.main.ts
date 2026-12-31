// Answers with what the mock claude has, as claude lists it as it initializes: the slash
// commands, for the text box's menu to list (see ClaudeSlashCommands), some of Claude Code's
// own, one of the skills that come with it, the task skill that comes with the app, a skill, a
// plugin's skill, an MCP server's prompt, and the skills of the project it works in; and the
// models it offers, when it was given any (see MockScript).
import type { MockModelSettings } from '../../mockModelSettings.main.ts';
import type { MockProject } from '../../mockProject.main.ts';
import { ControlRequestHandler } from '../controlRequestHandler.main.ts';
import type { ControlRequestInput } from '../controlRequestInput.main.ts';
import { ControlRequestOutput } from '../controlRequestOutput.main.ts';

export class InitializeControlRequestHandler extends ControlRequestHandler {
  private static readonly COMMANDS = [
    { name: 'compact', description: 'Clear conversation history but keep a summary in context', argumentHint: '<optional custom summarization instructions>', builtin: true },
    { name: 'floqix:task', description: '(floqix) Create, edit or delete tasks on your Tasks page.', argumentHint: '<what to do>', aliases: ['task'] },
    { name: 'context', description: 'Visualize current context usage as a colored grid', argumentHint: '', builtin: true },
    { name: 'usage', description: 'Show plan usage limits', argumentHint: '', aliases: ['cost', 'stats'], builtin: true },
    {
      name: 'code-review',
      description: 'Use when the user asks for a review of a change: finds the bugs in the current diff or a PR.',
      menuDescription: 'Review the current diff or a PR for bugs',
      argumentHint: '[low|medium|high|xhigh|max] [--fix] [--comment]',
      aliases: ['review'],
      builtin: true,
    },
    { name: 'model', description: 'Set the AI model for Claude Code', argumentHint: '<model>', builtin: true },
    { name: 'rename', description: 'Rename the current conversation', argumentHint: '[name]', aliases: ['name'], builtin: true },
    { name: 'init', description: 'Initialize a new CLAUDE.md file with codebase documentation', argumentHint: '', builtin: true },
    { name: 'color', description: 'Set the prompt bar color for this session', argumentHint: '[name]', builtin: true },
    { name: 'summarize-notes', description: 'Sum up a meeting’s notes as decisions and actions', argumentHint: '<file>' },
    { name: 'garden:plan-beds', description: 'Plan which beds to plant this season', argumentHint: '' },
    { name: 'calendar:schedule (MCP)', description: 'Schedule a meeting', argumentHint: '<when>' },
  ];

  private readonly project: MockProject;
  private readonly modelSettings: MockModelSettings;
  private readonly models?: object[];

  constructor(project: MockProject, modelSettings: MockModelSettings, models?: object[]) {
    super();
    this.project = project;
    this.modelSettings = modelSettings;
    this.models = models;
  }

  isMatch(given: ControlRequestInput) {
    return given.request.subtype === 'initialize';
  }

  handle() {
    const commands = [...InitializeControlRequestHandler.COMMANDS, ...this.project.skills()];
    return new ControlRequestOutput({ commands, ...(this.models ? { models: this.modelSettings.offered(this.models) } : {}) });
  }
}
