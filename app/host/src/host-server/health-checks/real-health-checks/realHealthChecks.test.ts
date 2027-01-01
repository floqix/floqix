import assert from 'node:assert/strict';
import path from 'node:path';
import { test } from 'node:test';
import { MockClaudeCli } from '../../../claude-cli/mock-claude-cli/mockClaudeCli.ts';
import { TempFolder } from '../../../test-helpers/tempFolder.ts';
import { RealHealthChecks } from './realHealthChecks.ts';

test('says what each check found where all is well', async () => {
  // Given
  const checks = new RealHealthChecks({ dataDir: TempFolder.make(), memory: false, claude: new MockClaudeCli('API provider: AWS Bedrock') });

  // When
  const results = await checks.run();

  // Then
  assert.deepEqual(results.map(({ check, problem }) => [check, problem]), [
    ['process', undefined],
    ['disk', undefined],
    ['claude-code', undefined],
    ['sign-in', undefined],
  ]);
});

test('finds everything that’s wrong, not only the first', async () => {
  // Given
  const checks = new RealHealthChecks({ dataDir: path.join(TempFolder.make(), 'missing'), memory: false, claude: new MockClaudeCli() });

  // When
  const results = await checks.run();

  // Then
  assert.deepEqual(results.filter(({ problem }) => problem).map(({ check }) => check), ['disk', 'sign-in']);
});
