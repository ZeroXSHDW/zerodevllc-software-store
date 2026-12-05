---
description: Fix build errors in TypeScript, JavaScript, React, Node.js, and other projects
agent: build-error-resolver
subtask: true
---

# Build-Fix Command

Fix build errors in your project using automated error analysis and targeted fixes.

## Purpose

This command analyzes build failures, identifies root causes, and applies minimal fixes to get your project building successfully.

## Usage

```
/build-fix [options]
```

## Available Options

- `--errors` - Provide specific error messages to fix
- `--file` - Target a specific file with build errors
- `--all` - Run analysis on all build failures in the project
- `--interactive` - Walk through fixes step-by-step

## When to Use

- After `npm run build` or `yarn build` fails
- When TypeScript compilation errors appear
- When webpack/Vite/Rollup build errors occur
- When ESLint/Prettier errors break the build
- When dependency resolution fails during build

## Build Error Types Handled

1. **TypeScript Errors**
   - Type mismatches
   - Missing exports/imports
   - Strict null checks
   - Module resolution

2. **JavaScript Errors**
   - Syntax errors
   - Reference errors
   - Undefined variables
   - Scope issues

3. **Dependency Errors**
   - Missing packages
   - Version conflicts
   - Peer dependency issues
   - Circular dependencies

4. **Framework Errors**
   - React component issues
   - Next.js build problems
   - Vue template errors
   - Angular compilation errors

## Workflow

### Step 1: Analyze Build Output
Run the build command and capture the error output.

### Step 2: Identify Root Cause
Pinpoint the specific line and type of error.

### Step 3: Apply Fix
Make minimal, targeted changes to fix the issue.

### Step 4: Verify Fix
Re-run the build to confirm the fix.

## Examples

### Example 1: Fix TypeScript Error
```
Error: Property 'name' does not exist on type 'User'
```

**Fix:** Add the property to the interface or add an optional check:
```typescript
// Before
const displayName = user.name

// After
const displayName = user.name ?? 'Unknown'
```

### Example 2: Fix Missing Import
```
Error: Cannot find module '@/components/Button'
```

**Fix:** Install missing package or correct the import path:
```bash
npm install @/components/Button  # if it's a package
# or
// Fix relative import path
```

### Example 3: Fix JSX Element Type
```
Error: JSX element type 'Button' does not have any construct or call signatures
```

**Fix:** Import the component or fix the export:
```typescript
// Before - missing import
<button>Click me</button>

// After - proper import
import { Button } from './Button'
<Button>Click me</Button>
```

## Related Commands

- `/tdd` - Test-driven development workflow
- `/test:lint` - Run linting and tests in CI mode
- `npm run build` - Run build directly
- `npx tsc --noEmit` - TypeScript type checking only

## Exit Codes

- `0`: Build fix applied successfully
- `1`: Could not auto-fix - manual intervention required
- `2`: Invalid options or missing dependencies