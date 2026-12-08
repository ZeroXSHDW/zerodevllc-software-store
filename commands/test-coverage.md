---
description: Analyze and improve test coverage
agent: tdd-guide
---
# Test Coverage Analysis

## Purpose

Analyze test coverage metrics and identify gaps in the test suite. Generates a comprehensive coverage report showing HTML structure, accessibility, security, and JavaScript unit test coverage.

## Usage

```
test-coverage
```

Or with the shorthand:

```
/test-coverage
```

## What It Does

The `/test-coverage` command:

1. **Runs the full test suite** with Mocha to capture pass/fail rates
2. **Generates a detailed coverage report** with metrics for:
   - HTML structure coverage (target: 90%)
   - Accessibility coverage (target: 90%)
   - Security coverage (target: 90%)
   - Test pass rate (target: 95%+)
3. **Outputs a summary table** with status indicators
4. **Saves reports** to `coverage-summary.json` and `coverage/index.html`
5. **Exits with code 0** if all targets are met, or code 1 if any target is missed

## Output

### Coverage Report Summary

```
============================================================
  TEST COVERAGE REPORT
============================================================

Metric          Coverage  Target       Status
  HTML Structure  100%      90%          ✓     
  Accessibility   100%      90%          ✓     
  Security        100%      90%          ✓     
  Test Pass Rate  100%      95%+         ✓     
  Total Tests     123/123   all passing  ✓     

--- Coverage Areas ---

  HTML Structure                      ✓ 100%
  Accessibility (ARIA)                ✓ 100%
  Security Attributes                 ✓ 100%
  CSS/Styling                         ✓ 100%
  Responsive Design                   ✓ 100%
  Configuration Validation            ✓ 100%
  Script Validation                   ✓ 100%
  Featured Product Section            ✓ 100%
  Repository List                     ✓ 100%
  JavaScript Unit Tests               ✓ 100%

--- Overall Coverage: 100%
  Status: ✓ PASSING
============================================================
```

### Saved Files

- `coverage-summary.json` — Structured coverage data with overallCoverage, htmlCoverage, accessibilityCoverage, securityCoverage, testPassRate, totalTests, passedTests, and testSuites
- `coverage/index.html` — Human-readable HTML coverage report with progress bars and statistics

### Exit Codes

- **0**: All verification checks passed (all targets met)
- **1**: One or more verification checks failed (one or more targets missed)

## Related Commands

- `/tdd` — Enforce TDD workflow with 80%+ coverage
- `/verify` — Run comprehensive verification suite with all quality gates
- `npm test` — Run Mocha tests directly
- `npm run test:coverage` — Run coverage report generation
- `node scripts/coverage-report.js` — Generate coverage report script

## When to Use

- Before committing changes to ensure coverage targets are met
- During CI/CD pipeline execution as a quality gate
- When onboarding new developers to understand project coverage standards
- After major refactoring to verify coverage hasn't decreased
- Before releasing to production to ensure minimum coverage thresholds are maintained

## Coverage Targets

| Metric | Target |
|--------|--------|
| HTML Structure Coverage | 90% |
| Accessibility Coverage | 90% |
| Security Coverage | 90% |
| Test Pass Rate | 95%+ |

## Example

```
$ test-coverage

============================================================
  TEST COVERAGE REPORT
============================================================

Metric          Coverage  Target       Status
  HTML Structure  92%       90%          ✓     
  Accessibility   95%       90%          ✓     
  Security        88%       90%          ✗     
  Test Pass Rate  100%      95%+         ✓     
  Total Tests     115/123   all passing  ✗     

--- Coverage Areas ---

  HTML Structure                      ✓ 100%
  Accessibility (ARIA)                ✓ 100%
  Security Attributes                 ✗ 88%     ← needs attention
  CSS/Styling                         ✓ 100%
  Responsive Design                   ✓ 100%
  Configuration Validation            ✓ 100%
  Script Validation                   ✓ 100%
  Featured Product Section            ✓ 100%
  Repository List                     ✓ 100%
  JavaScript Unit Tests               ✓ 100%

--- Overall Coverage: 91%
  Status: ✗ NEEDS ATTENTION
============================================================
```

In this example, the Security coverage is at 88% (below the 90% target), indicating areas where additional security-related tests should be added.
