import type { AppFolders } from '../../../../e2e/lib/app-folders/appFolders.ts';
import { Turn } from '../../../../e2e/lib/turn.ts';
import { Scene } from './scene.ts';

// The questions that Claude asks with choices, in its chat.
export class QuestionsScene extends Scene {
  readonly name = 'questions';

  private static readonly QUESTIONS = [
    {
      question: 'How long should a gift card last?',
      header: 'Expiry',
      options: [
        { label: 'It never expires (Recommended)', description: 'There is no date to track, and no reminder to send.' },
        { label: 'Two years', description: 'A reminder goes out a month before.' },
      ],
      multiSelect: false,
    },
    {
      question: 'What can it pay for?',
      header: 'Pays for',
      options: [
        { label: 'Items', description: 'Everything in the cart.' },
        { label: 'Shipping', description: 'What the delivery costs.' },
      ],
      multiSelect: true,
    },
  ];
  private static readonly ASKING = new Turn()
    .thinking()
    .call('questions-1', 'AskUserQuestion', { questions: QuestionsScene.QUESTIONS })
    .ask('ask-1', { tool_name: 'AskUserQuestion', display_name: 'AskUserQuestion', input: { questions: QuestionsScene.QUESTIONS }, tool_use_id: 'questions-1', requires_user_interaction: true })
    .result('questions-1', 'Your questions have been answered.')
    .reply('Done.').lines;

  protected async play(folders: AppFolders) {
    folders.sessions({ tabs: [{ id: 1, title: 'Sell gift cards', projectId: 1, renamed: true }], selectedId: 1, nextId: 2, projects: [{ id: 1, name: 'shop', path: folders.folder('shop'), open: true }], nextProjectId: 2 });
    const app = await Scene.startApp(folders, { claude: [QuestionsScene.ASKING] }, Scene.PAGE_WINDOW_WIDTH, 800);
    await app.send('Sell gift cards in the shop.');
    await app.find({ name: 'How long should a gift card last?' });
    await app.click({ selector: '[role="radio"]', name: 'It never expires' });
    await this.partsPicture(app, 'questions', { of: [{ selector: '[role="group"][aria-label="Questions from Claude"]' }] });
  }
}
