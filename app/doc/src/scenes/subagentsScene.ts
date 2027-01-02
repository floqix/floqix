import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// Claude at work with subagents, and a command that it left running in the background: the buttons
// under the text box that count them, and what each of the two opens.
export class SubagentsScene extends Scene {
  readonly name = 'subagents';

  private static readonly SERVER = { command: 'npm run dev', description: 'Start the dev server', run_in_background: true };
  private static readonly OUTPUT = '> shop@1.0.0 dev\n> node --watch src/server.ts\n\nReady at http://localhost:3000/\n';
  private static readonly RATES = { description: 'Check the shipping rates', prompt: "Compare src/shipping/rates.ts with the carrier's price list.", subagent_type: 'general-purpose' };
  private static readonly PAYMENTS = {
    description: 'Review the payment code',
    prompt: 'Review src/payments/ for anything that could charge a customer twice. Report each place, with its file and line.',
    subagent_type: 'general-purpose',
  };
  private static readonly PAGE = { description: 'Try the checkout page', prompt: 'Order something at http://localhost:3000/ with each way to pay. Report what fails.', subagent_type: 'general-purpose' };
  private static readonly MAILS = { description: 'Read the emails we send', prompt: 'Read the emails in src/emails/ that an order sends. Report what is wrong or missing.', subagent_type: 'general-purpose' };
  // Each subagent's ID, which is its call's too, with what it's asked, in the order that they start.
  private static readonly AGENTS = Object.entries({ payments: SubagentsScene.PAYMENTS, page: SubagentsScene.PAGE, mails: SubagentsScene.MAILS, rates: SubagentsScene.RATES });
  private static readonly AGENTS_BUTTON = { selector: 'button', pattern: /^\d+ agents? · / };
  private static readonly COMMANDS_BUTTON = { selector: 'button', pattern: /^\d+ commands? · / };
  private static readonly DIALOG = { selector: '[role="dialog"]' };

  protected async play(folders: AppFolders) {
    folders.sessions({ tabs: [{ id: 1, title: 'Check the checkout', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }], nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [SubagentsScene.turn()], outputs: { b1: SubagentsScene.OUTPUT } }, Scene.PAGE_WINDOW_WIDTH, 800);
    await app.send('Check the whole checkout.');
    // First all four, as the button counts up to three on the way there too.
    await app.find({ ...SubagentsScene.AGENTS_BUTTON, pattern: /^4 agents · / });
    await app.find({ ...SubagentsScene.AGENTS_BUTTON, pattern: /^3 agents · / });
    await app.pauseClock();
    await app.advanceClock(74_000);
    await this.partsPicture(app, 'background-work', { of: [Scene.TEXT_BOX], ring: [SubagentsScene.AGENTS_BUTTON, SubagentsScene.COMMANDS_BUTTON], ringGap: 0, padding: 12 });
    await app.click(SubagentsScene.AGENTS_BUTTON);
    await app.find({ name: 'Agent map' });
    await this.dialogPicture(app, 'agent-map', {});
    // A narrow screen has no room for the session beside its subagents, so it gets those alone.
    await this.picture(app, 'agent-map-narrow', { of: [SubagentsScene.onMap(SubagentsScene.PAYMENTS), SubagentsScene.onMap(SubagentsScene.RATES)], padding: 20 });
    await app.click({ name: SubagentsScene.PAYMENTS.description, within: SubagentsScene.DIALOG });
    await app.find({ name: 'Stop agent' });
    await this.dialogPicture(app, 'agent-card', {});
    await app.press('Escape');
    await app.waitUntilGone({ name: 'Stop agent' });
    await app.press('Escape');
    await app.waitUntilGone(SubagentsScene.DIALOG);
    await app.click(SubagentsScene.COMMANDS_BUTTON);
    await app.click({ name: SubagentsScene.SERVER.description, within: SubagentsScene.DIALOG });
    await app.find({ name: 'Stop command' });
    await this.dialogPicture(app, 'command-card', {});
  }

  // The row on the agent map of the subagent with the description given.
  private static onMap({ description }: { description: string }) {
    return { selector: '[role="dialog"] button', pattern: new RegExp(`^${description}`) };
  }

  // Claude starting the server and the four subagents, of which one ends after a few seconds, and the
  // others work on.
  private static turn() {
    const turn = new Turn()
      .thinking()
      .call('server', 'Bash', SubagentsScene.SERVER)
      .system('task_started', { task_id: 'b1', tool_use_id: 'server', description: SubagentsScene.SERVER.description, task_type: 'local_bash', is_backgrounded: true })
      .result('server', 'Command running in background with ID: b1.', { details: { backgroundTaskId: 'b1' } });
    for (const [id, input] of SubagentsScene.AGENTS) {
      turn.call(id, 'Agent', input).system('task_started', { task_id: id, tool_use_id: id, subagent_type: input.subagent_type, is_backgrounded: false, description: input.description }).prompt(input.prompt, id);
    }
    return turn
      .call('files', 'Glob', { pattern: 'src/payments/*.ts' }, 'payments')
      .result('files', 'src/payments/charge.ts\nsrc/payments/retry.ts', { parent: 'payments' })
      .call('charge', 'Read', { file_path: 'src/payments/charge.ts' }, 'payments')
      .result('charge', '1\texport async function charge(order: Order) {', { parent: 'payments' })
      .call('retry', 'Read', { file_path: 'src/payments/retry.ts' }, 'payments')
      .result('retry', '1\texport async function retry(order: Order) {', { parent: 'payments' })
      .system('task_progress', { task_id: 'payments', tool_use_id: 'payments', description: 'Reading the code', usage: { total_tokens: 41_200, tool_uses: 4 } })
      .system('task_progress', { task_id: 'page', tool_use_id: 'page', description: 'Ordering a mug', usage: { total_tokens: 33_800, tool_uses: 6 } })
      .system('task_progress', { task_id: 'mails', tool_use_id: 'mails', description: 'Reading the emails', usage: { total_tokens: 20_700, tool_uses: 5 } })
      .call('tests', 'Bash', { command: 'npm test -- payments', description: 'Run the tests of the payments' }, 'payments')
      .wait(9_000)
      .system('task_updated', { task_id: 'rates', patch: { status: 'completed' } })
      .resultBlocks('rates', [{ type: 'text', text: 'All 14 rates match the price list.' }], { details: { totalTokens: 18_400, totalToolUseCount: 3 } })
      .wait(600_000)
      .reply('Done.').lines;
  }
}
