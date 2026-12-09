import assert from 'node:assert';
import { createLink, createRepoCard, compareRepos, validateConfig, formatRepoStats, HIDDEN_REPOS } from './src/app.js';

// Test formatRepoStats - this should FAIL because formatRepoStats doesn't exist yet
try {
  const result = formatRepoStats({
    name: 'my-repo',
    description: 'A test repo',
    stargazers_count: 5,
  });
  console.log('formatRepoStats result:', result);
  assert.strictEqual(result, 'my-repo - A test repo (5 stars)', 'Test passed');
  console.log('TEST PASSED');
} catch (e) {
  console.log('TEST FAILED (expected in RED phase):', e.message);
  process.exit(1);
}