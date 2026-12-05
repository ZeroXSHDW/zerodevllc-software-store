---
name: tdd-workflow
description: Test-driven development workflow with 80%+ coverage
origin: ECC
---

# Test-Driven Development Workflow

## When to Activate

Use this skill when you need to implement a new feature, fix a bug, or refactor existing code while maintaining high test quality. Always start with tests before implementation.

## Core Concepts

The TDD workflow follows the **RED-GREEN-REFACTOR** cycle:

1. **RED**: Write a failing test first that defines the desired behavior
2. **GREEN**: Write minimal implementation code to make the test pass
3. **REFACTOR**: Improve the code structure while keeping all tests green
4. **REPEAT**: Continue the cycle until the feature is complete

## Key Principles

- **Tests come first** - Never write implementation code before the test
- **80%+ coverage minimum** - Standard code must have at least 80% test coverage
- **100% for critical code** - Financial calculations, authentication, and security-sensitive code require 100% coverage
- **Tests must be independent** - No shared state between tests
- **Test edge cases** - Test null, empty, invalid inputs, and boundary conditions

## Code Examples

### Writing a Failing Test (RED)

```typescript
import { calculateTax } from './tax'

describe('calculateTax', () => {
  it('calculates tax correctly for valid input', () => {
    const result = calculateTax(100, 0.1)
    expect(result).toBe(10)
  })

  it('handles zero amount', () => {
    const result = calculateTax(0, 0.1)
    expect(result).toBe(0)
  })

  it('handles negative amount', () => {
    expect(() => calculateTax(-100, 0.1)).toThrow()
  })
})
```

### Minimal Implementation (GREEN)

```typescript
export function calculateTax(amount: number, rate: number): number {
  return amount * rate
}
```

### Refactoring (IMPROVE)

```typescript
// Before
export function calculateTax(amount: number, rate: number): number {
  return amount * rate
}

// After - with better naming and documentation
/** Calculates tax amount given a price and tax rate */
export function calculateTax(amount: number, taxRate: number): number {
  return amount * taxRate
}
```

## Anti-Patterns

❌ **Writing implementation before tests** - This defeats the purpose of TDD
❌ **Testing implementation details** - Test behavior, not internal state
❌ **Skipping the RED phase** - Always verify tests fail before implementing
❌ **Ignoring edge cases** - Test null, empty, min, max values
❌ **Tests depending on each other** - Each test should be self-contained

## Best Practices

- [ ] Write the test before the implementation
- [ ] Run tests to confirm they fail (RED)
- [ ] Write minimal code to pass the test (GREEN)
- [ ] Run tests to confirm they pass
- [ ] Refactor the implementation
- [ ] Run tests again to ensure they still pass
- [ ] Verify 80%+ coverage for standard code
- [ ] Add integration tests for API endpoints
- [ ] Add E2E tests for critical user flows
- [ ] Document edge cases in test names

## Related Skills

- `security-review` - For security-critical code with 100% coverage requirement
- `api-design` - For API endpoints with integration tests
- `refactoring-workflow` - For improving existing code with test coverage