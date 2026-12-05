---
description: Run comprehensive verification suite with coverage checks
agent: tdd-guide
subtask: true
---

# Verify Command

Run a comprehensive verification suite that validates the entire project, generates coverage reports, and ensures all quality gates pass.

## Purpose

This command performs end-to-end verification of:
- HTML structure and accessibility
- Configuration files and consistency
- Security best practices
- Test coverage and quality gates
- CI/CD workflow configuration

## Usage

```
/verify
```

## Verification Process

### Phase 1: Test Execution
1. Run all unit tests with Mocha
2. Validate test pass rate meets 95%+ threshold
3. Report test results and statistics

### Phase 2: Coverage Analysis
1. Analyze HTML structure coverage (90% target)
2. Check accessibility coverage (90% target)
3. Verify security coverage (90% target)
4. Generate detailed coverage report

### Phase 3: Quality Gates
1. HTML validation with html-validate
2. ESLint code quality checks
3. Configuration consistency verification
4. CI workflow validation

### Phase 4: Reporting
1. Generate human-readable summary
2. Save coverage reports (JSON and HTML)
3. Display final pass/fail status
4. Highlight any failures with remediation guidance

## Output Format

```
============================================================
  VERIFICATION REPORT
============================================================

✓ Tests: 83/83 passing (100%)
✓ HTML Coverage: 100% (90% target)
✓ Accessibility Coverage: 100% (90% target)
✓ Security Coverage: 100% (90% target)

Status: PASSING

Coverage reports saved to:
- coverage/index.html
- coverage-summary.json
```

## Exit Codes

- `0`: All verification checks passed
- `1`: One or more verification checks failed

## Failure Handling

When verification fails:
1. Detailed error messages are displayed
2. Specific test failures are highlighted
3. Coverage shortfalls are reported
4. Remediation suggestions are provided

## Related Commands

- `/tdd` - Test-driven development workflow
- `/test:lint` - Run linting and tests in CI mode
- `npm test` - Run Mocha tests directly
- `node scripts/coverage-report.js` - Generate coverage report

## When to Use

- Before committing changes
- During CI/CD pipeline execution
- When onboarding new developers
- After major refactoring
- Before releasing to production

This verification command ensures code quality, test coverage, and security compliance across the entire project.