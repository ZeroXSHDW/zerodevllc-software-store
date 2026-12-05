---
description: Refactor and clean up code, removing dead code and improving structure
agent: refactor-cleaner
subtask: true
---

# Refactor Clean Command

Refactor and clean up code, removing dead code, improving structure, and following best practices.

## What This Command Does

This command guides you through a structured refactoring process to improve code quality, remove dead code, and apply best practices while maintaining functionality.

## Usage

```
/refactor-clean [file-or-directory] [options]
```

- `file-or-directory` - Path to code to refactor (defaults to current directory)
- Options can include specific refactoring types

## Refactoring Phases

### Phase 1: Analyze
- Identify dead code, unused imports, unreachable branches
- Check for code smells and anti-patterns
- Assess test coverage

### Phase 2: Clean Up
- Remove unused variables, functions, imports
- Clean up formatting and styling
- Remove commented-out code
- Consolidate duplicated logic

### Phase 3: Improve Structure
- Rename variables/functions for clarity
- Extract constants and utilities
- Improve function signatures
- Organize modules and imports

### Phase 4: Verify
- Run tests to ensure nothing broken
- Check coverage minimums (80%+)
- Verify no regressions

## Examples

### Basic refactoring
```
/refactor-clean src/components/
```

### With specific focus
```
/refactor-clean src/utils --focus dead-code,imports
```

### Check only, no changes
```
/refactor-clean src/ --check-only
```

## Best Practices

- [ ] Run tests before refactoring to establish baseline
- [ ] Make small, incremental changes
- [ ] Commit after each meaningful improvement
- [ ] Verify tests pass after each change
- [ ] Maintain 80%+ test coverage
- [ ] Focus on one type of cleanup at a time

## Related Commands

- `/tdd` - For test-driven development workflow
- `/commit` - For creating git commits after refactoring