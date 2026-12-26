import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { MockClaudeCli } from '../../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { Testing } from '../../testing.ts';
import { RealHealthChecks } from './realHealthChecks.ts';

test('finds nothing wrong where every check passes', async () => {
  // Given
  const checks = new RealHealthChecks({ dataDir: Testing.tempFolder(), memory: false, claude: new MockClaudeCli('API provider: AWS Bedrock') });

  // When
  const problems = await checks.problems();

  // Then
  assert.deepEqual(problems, []);
});

test('finds everything that’s wrong, not only the first', async () => {
  // Given
  const checks = new RealHealthChecks({ dataDir: path.join(Testing.tempFolder(), 'missing'), memory: false, claude: new MockClaudeCli() });

  // When
  const problems = await checks.problems();

  // Then
  assert.deepEqual(problems.map(({ check }) => check), ['disk', 'claude']);
});
