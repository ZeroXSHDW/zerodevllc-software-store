import assert from 'node:assert';
import { formatRepoStats } from './src/app.js';

// Test 1: Basic formatting
try {
  const result = formatRepoStats({
    name: 'my-repo',
    description: 'A test repo',
    stargazers_count: 5,
  });
  assert.strictEqual(result, 'my-repo - A test repo (5 stars)', 'Test 1 failed');
  console.log('TEST 1 PASSED: Basic formatting');
} catch (e) {
  console.log('TEST 1 FAILED:', e.message);
  process.exit(1);
}

// Test 2: Missing description fallback
try {
  const result = formatRepoStats({
    name: 'my-repo',
    stargazers_count: 10,
  });
  assert.strictEqual(result, 'my-repo - No description provided. (10 stars)', 'Test 2 failed');
  console.log('TEST 2 PASSED: Missing description fallback');
} catch (e) {
  console.log('TEST 2 FAILED:', e.message);
  process.exit(1);
}

// Test 3: Null description fallback
try {
  const result = formatRepoStats({
    name: 'my-repo',
    description: null,
    stargazers_count: 3,
  });
  assert.strictEqual(result, 'my-repo - No description provided. (3 stars)', 'Test 3 failed');
  console.log('TEST 3 PASSED: Null description fallback');
} catch (e) {
  console.log('TEST 3 FAILED:', e.message);
  process.exit(1);
}

// Test 4: Undefined stargazers_count fallback to 0
try {
  const result = formatRepoStats({
    name: 'my-repo',
    description: 'A repo',
  });
  assert.strictEqual(result, 'my-repo - A repo (0 stars)', 'Test 4 failed');
  console.log('TEST 4 PASSED: Undefined stargazers_count fallback');
} catch (e) {
  console.log('TEST 4 FAILED:', e.message);
  process.exit(1);
}

// Test 5: Zero star count
try {
  const result = formatRepoStats({
    name: 'my-repo',
    description: 'A repo',
    stargazers_count: 0,
  });
  assert.strictEqual(result, 'my-repo - A repo (0 stars)', 'Test 5 failed');
  console.log('TEST 5 PASSED: Zero star count');
} catch (e) {
  console.log('TEST 5 FAILED:', e.message);
  process.exit(1);
}

// Test 6: High star count
try {
  const result = formatRepoStats({
    name: 'super-repo',
    description: 'Popular repo',
    stargazers_count: 10000,
  });
  assert.strictEqual(result, 'super-repo - Popular repo (10000 stars)', 'Test 6 failed');
  console.log('TEST 6 PASSED: High star count');
} catch (e) {
  console.log('TEST 6 FAILED:', e.message);
  process.exit(1);
}

// Test 7: Repo name with underscores and hyphens
try {
  const result = formatRepoStats({
    name: 'my-test_repo-name',
    description: 'Test',
    stargazers_count: 1,
  });
  assert.strictEqual(result, 'my-test_repo-name - Test (1 stars)', 'Test 7 failed');
  console.log('TEST 7 PASSED: Repo name with underscores/hyphens');
} catch (e) {
  console.log('TEST 7 FAILED:', e.message);
  process.exit(1);
}

// Test 8: Empty string description
try {
  const result = formatRepoStats({
    name: 'my-repo',
    description: '',
    stargazers_count: 3,
  });
  assert.strictEqual(result, 'my-repo -  (3 stars)', 'Test 8 failed');
  console.log('TEST 8 PASSED: Empty string description');
} catch (e) {
  console.log('TEST 8 FAILED:', e.message);
  process.exit(1);
}

// Test 9: Missing name
try {
  const result = formatRepoStats({
    description: 'A repo',
    stargazers_count: 5,
  });
  assert.strictEqual(result, ' - A repo (5 stars)', 'Test 9 failed');
  console.log('TEST 9 PASSED: Missing name');
} catch (e) {
  console.log('TEST 9 FAILED:', e.message);
  process.exit(1);
}

// Test 10: All fields missing
try {
  const result = formatRepoStats({});
  assert.strictEqual(result, ' - No description provided. (0 stars)', 'Test 10 failed');
  console.log('TEST 10 PASSED: All fields missing');
} catch (e) {
  console.log('TEST 10 FAILED:', e.message);
  process.exit(1);
}

console.log('\nALL 10 TESTS PASSED!');