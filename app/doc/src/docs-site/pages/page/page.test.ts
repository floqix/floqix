import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Page } from './page.ts';

test('takes its title, lead, and sections from its Markdown', () => {
  // Given
  const markdown = '# Tasks\n\nWork for Claude.\n\n## Give Claude a task\n\n### In the list\n\n## What each **status** means\n';

  // When
  const { title, lead, sections, url } = new Page('guides/tasks.md', markdown);

  // Then
  assert.deepEqual(
    { title, lead, sections, url },
    {
      title: 'Tasks',
      lead: 'Work for Claude.',
      sections: [
        { anchor: 'give-claude-a-task', title: 'Give Claude a task' },
        { anchor: 'what-each-status-means', title: 'What each status means' },
      ],
      url: 'guides/tasks/',
    },
  );
});

test("fails when it doesn't start with its title", () => {
  // Given
  const markdown = 'Work for Claude.\n\n# Tasks\n';

  // When
  const read = () => new Page('tasks.md', markdown);

  // Then
  assert.throws(read, /tasks\.md doesn't start with its title/);
});

test("fails when it doesn't say what it's about", () => {
  // Given
  const markdown = '# Tasks\n\n## Give Claude a task\n';

  // When
  const read = () => new Page('tasks.md', markdown);

  // Then
  assert.throws(read, /tasks\.md has no paragraph after its title/);
});

test('curls the quotes that its words have', () => {
  // Given
  const markdown = `# Claude's "plan"\n\nIt's "the plan" ("yours").\n`;

  // When
  const { title, lead } = new Page('plan.md', markdown);

  // Then
  assert.deepEqual({ title, lead }, { title: 'Claude’s “plan”', lead: 'It’s “the plan” (“yours”).' });
});

test('has the pictures of the app on it, and not the icons', () => {
  // Given
  const markdown = '# Tasks\n\nWork.\n\n![The list.](../../images/tasks.webp)\n\n![](../../icons/check.svg) Done\n';

  // When
  const { pictures } = new Page('guides/tasks.md', markdown);

  // Then
  assert.deepEqual(pictures, ['images/tasks.webp']);
});

test('links to what else is published from where it is', () => {
  // Given
  const pages = [new Page('index.md', '# Docs\n\nAll.'), new Page('tasks.md', '# Tasks\n\nWork.'), new Page('guides/ssh.md', '# SSH\n\nHosts.')];

  // When
  const urls = pages.map((page) => [page.urlTo(''), page.urlTo('tasks/'), page.urlTo('../releases/')]);

  // Then
  assert.deepEqual(urls, [
    ['./', 'tasks/', '../releases/'],
    ['../', '../tasks/', '../../releases/'],
    ['../../', '../../tasks/', '../../../releases/'],
  ]);
});
