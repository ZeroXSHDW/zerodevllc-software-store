---
name: refactor-cleaner
description: Dead code cleanup and code quality improvement specialist
origin: ECC
---

# Refactor-Cleaner Specialist

## When to Activate

Use this skill for:
- Removing dead code, unused functions, and obsolete files
- Cleaning up duplicated code
- Improving code structure without changing behavior
- Simplifying complex code while maintaining test coverage
- Removing obsolete TODOs, FIXMEs, and TODO comments

## Core Concepts

Dead code cleanup is about improving code quality by:
1. **Removing unused code** - Functions, classes, imports, files that are never called
2. **Eliminating duplication** - DRY (Don't Repeat Yourself) principles
3. **Simplifying structure** - Making code more readable and maintainable
4. **Updating documentation** - Removing obsolete comments and docstrings

## Workflow

### Step 1: Analyze Current State
- Run tests to establish baseline
- Check test coverage
- Identify code that tests don't touch

### Step 2: Find Dead Code
- Look for unused imports, variables, functions
- Identify files not imported/used anywhere
- Find duplicated code blocks

### Step 3: Verify Usage
- Check git history for recent usage
- Search codebase for references
- Verify with team if code might be used externally

### Step 4: Remove Safely
- Delete in small, test-verifiable chunks
- Run tests after each deletion
- Keep changes granular and reversible

### Step 5: Verify Completeness
- All tests pass
- Code coverage maintained or improved
- No functionality broken

## Code Examples

### Finding Unused Imports

```javascript
// Before - unused imports
import React from 'react'
import { useState } from 'react'
import { unusedFunction } from './utils'
import { Button } from './components/Button'

function MyComponent() {
  const [count, setCount] = useState(0)
  return <div>{count}</div>
}

// After - only used imports
import { useState } from 'react'

function MyComponent() {
  const [count, setCount] = useState(0)
  return <div>{count}</div>
}
```

### Removing Unused Functions

```typescript
// Before - multiple unused functions
export function validFunction(a: number, b: number) {
  return a + b
}

export function unusedFunction1() {
  return 'not used anywhere'
}

export function unusedFunction2(x: string) {
  return x.toUpperCase()
}

export function anotherUsedFunction(x: number) {
  return x * 2
}

// After - remove unused, keep used
export function validFunction(a: number, b: number) {
  return a + b
}

export function anotherUsedFunction(x: number) {
  return x * 2
}
```

### Consolidating Duplicated Code

```typescript
// Before - duplicated logic
class UserValidator {
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email) && email.length <= 254
  }
}

class ContactValidator {
  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email) && email.length <= 254
  }
}

// After - extract to shared utility
const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email) && email.length <= 254
}

class UserValidator {
  validateEmail(email: string): boolean {
    return isValidEmail(email)
  }
}

class ContactValidator {
  validateEmail(email: string): boolean {
    return isValidEmail(email)
  }
}
```

## Anti-Patterns

❌ **Deleting code without tests passing** - Always verify with test suite
❌ **Removing code used externally** - Check API consumers, documentation
❌ **Big-bang refactoring** - Make small, reversible changes
❌ **Breaking existing functionality** - Run tests after every change
❌ **Removing TODOs without addressing them** - TODOs should be resolved, not just deleted

## Best Practices

- [ ] Run tests before starting
- [ ] Check code coverage before and after
- [ ] Use git to find last usage (git blame, git log)
- [ ] Search entire codebase before deletion
- [ ] Remove in small, test-verifiable chunks
- [ ] Keep tests green throughout
- [ ] Remove obsolete comments (keep meaningful documentation)
- [ ] Consolidate similar patterns
- [ ] Update imports after removing files

## Related Skills

- `tdd-workflow` - Ensure you have tests before refactoring
- `security-review` - Verify removed code wasn't security-relevant
- `code-reviewer` - Get feedback on cleanup changes