// Requests of claude's to use a tool, for the tests of the app's part in them
// (permissionRequests, pendingPermissions, permissionAnswers and sessionGrants), written as
// claude 2.1.332 printed them, started with --permission-prompt-tool stdio.
import type { ToolPermissionAsk } from '../../../lib/claude-client/interfaces/ToolPermissionAsk.main.ts';

export class SampleAsks {
  // An edit that an ask rule in the project's .claude/settings.json holds for you.
  static readonly RULED_EDIT: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'Edit',
    display_name: 'Edit',
    input: { file_path: 'C:\\project\\src\\CLAUDE.md', old_string: '# Src', new_string: '# Src\nprobe', replace_all: false },
    description: 'src\\CLAUDE.md',
    decision_reason_type: 'rule',
    decision_reason_rule_source: 'projectSettings',
  };

  // An edit in Manual mode, which offers to accept every edit for the session.
  static readonly MANUAL_EDIT: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'Edit',
    display_name: 'Edit',
    input: { file_path: 'C:\\project\\notes.md', old_string: 'a', new_string: 'b', replace_all: false },
    description: 'notes.md',
    permission_suggestions: [{ type: 'setMode', mode: 'acceptEdits', destination: 'session' }],
  };

  // A file read outside the folders Claude works in.
  static readonly OUTSIDE_READ: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'Read',
    display_name: 'Read',
    input: { file_path: 'C:\\Windows\\win.ini' },
    description: 'C:\\Windows\\win.ini',
    permission_suggestions: [
      { type: 'addRules', rules: [{ toolName: 'Read', ruleContent: '//c/Windows/**' }], behavior: 'allow', destination: 'session' },
    ],
    decision_reason: 'Path is outside allowed working directories',
    decision_reason_type: 'workingDir',
  };

  // A command, which offers a rule for the project.
  static readonly COMMAND: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'Bash',
    display_name: 'Bash',
    input: { command: 'npm test', description: 'Run the tests' },
    permission_suggestions: [
      { type: 'addRules', rules: [{ toolName: 'Bash', ruleContent: 'npm test:*' }], behavior: 'allow', destination: 'localSettings' },
    ],
  };

  // An edit in Manual mode for which claude offers a switch to Bypass Permissions instead.
  static readonly BYPASS: ToolPermissionAsk = { ...SampleAsks.MANUAL_EDIT, permission_suggestions: [{ type: 'setMode', mode: 'bypassPermissions', destination: 'session' }] };

  // Another edit to the file that RULED_EDIT changes.
  static readonly RULED_EDIT_AGAIN: ToolPermissionAsk = { ...SampleAsks.RULED_EDIT, input: { ...SampleAsks.RULED_EDIT.input, old_string: 'probe', new_string: 'probe 2' } };

  // Questions Claude asks you, as claude asks permission for them: one whose options have
  // previews, and one where you may pick more than one.
  static readonly QUESTIONS = [
    {
      question: 'Which layout do you want?',
      header: 'Layout',
      options: [
        { label: 'Rows', description: 'Stack items one below another.', preview: '+------+\n| item |\n+------+' },
        { label: 'Grid', description: 'Arrange items side by side.', preview: '+---+---+\n| 1 | 2 |\n+---+---+' },
      ],
      multiSelect: false,
    },
    {
      question: 'Which sizes?',
      header: 'Sizes',
      options: [
        { label: 'Small', description: 'Compact items.' },
        { label: 'Large', description: 'Bigger items.' },
      ],
      multiSelect: true,
    },
  ];
  static readonly QUESTION: ToolPermissionAsk = {
    subtype: 'can_use_tool',
    tool_name: 'AskUserQuestion',
    display_name: 'AskUserQuestion',
    input: { questions: SampleAsks.QUESTIONS },
    tool_use_id: 'toolu_01Questions',
    requires_user_interaction: true,
  };
}
