// Tests for finding the skills a task's description names (skillReferences.ts). npm test
// runs them.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { SlashCommand } from '../../../../lib/bridge.ts';
import type { SkillReference } from '../interfaces/SkillReference.ts';
import { SkillReferences } from './skillReferences.ts';

const SKILLS: SlashCommand[] = [
  { name: 'write-tests', description: 'Write tests', argumentHint: '', aliases: [], kind: 'skill' },
  { name: 'ui_ux_design', description: 'Design options', argumentHint: '', aliases: [], kind: 'skill' },
  { name: 'deploy', description: 'Deploy the app', argumentHint: '', aliases: [], kind: 'skill' },
  { name: 'kit:mockup', description: 'Draw a mockup', argumentHint: '', aliases: [], kind: 'plugin' },
  { name: 'code-review', description: 'Review the diff', argumentHint: '', aliases: [], kind: 'builtin' },
  { name: 'verify', description: 'Try the change', argumentHint: '', aliases: [], kind: 'builtin' },
];

// Each reference found in text, as its name and what it is.
function found(text: string) {
  return SkillReferences.in(text, SKILLS).map((reference) => `${reference.name} ${kindOf(reference)}`);
}

// What a reference is: a skill, a typo of one, or unknown.
function kindOf(reference: SkillReference) {
  if (reference.skill) return 'skill';
  return reference.suggestion ? 'typo' : 'unknown';
}

test('a skill the project has is found at the start of the text, after a space, a line break or a bracket', () => {
  // Given
  const text = '/write-tests first, then\n/ui_ux_design and (/kit:mockup), and /code-review';

  // When
  const names = found(text);

  // Then
  assert.deepEqual(names, ['write-tests skill', 'ui_ux_design skill', 'kit:mockup skill', 'code-review skill']);
});

test('where a skill is found starts at its slash and ends before the punctuation after it', () => {
  // Given
  const text = 'Run /code-review.';

  // When
  const [reference] = SkillReferences.in(text, SKILLS);

  // Then
  assert.deepEqual([reference.start, reference.end, text.slice(reference.start, reference.end)], [4, 16, '/code-review']);
});

test("a path, a /word that's no skill's name and a slash inside a word aren't skills", () => {
  // Given
  const text = 'See /etc/hosts, keep /health up, and read and/or skim it.';

  // When
  const names = found(text);

  // Then
  assert.deepEqual(names, []);
});

test("a name within two letters of a skill's is a typo of it", () => {
  // Given
  const text = 'Then /code-revew it.';

  // When
  const [reference] = SkillReferences.in(text, SKILLS);

  // Then
  assert.deepEqual([kindOf(reference), reference.suggestion?.name], ['typo', 'code-review']);
});

test("a plain word is a typo of one of your skills or the project's, but not of one that comes with Claude Code", () => {
  // Given
  const text = 'Read /deploys and /verifys.';

  // When
  const names = found(text);

  // Then
  assert.deepEqual(names, ['deploys typo']);
});

test("a name written as a skill's, that the project has no skill for, is unknown", () => {
  // Given
  const text = 'Follow /coding-style.';

  // When
  const names = found(text);

  // Then
  assert.deepEqual(names, ['coding-style unknown']);
});

test("a skill's name is found whatever its case", () => {
  // Given
  const text = 'Use /Code-Review.';

  // When
  const names = found(text);

  // Then
  assert.deepEqual(names, ['Code-Review skill']);
});
