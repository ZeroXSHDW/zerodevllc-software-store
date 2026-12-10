---
name: planning-template
description: Comprehensive planning template and framework for using the planner agent effectively
origin: ECC
---

# Planning Framework: Using the Planner Agent Effectively

## When to Use the Planner Agent

Use the **planner agent** when you need to:

### 1. Complex Feature Implementation
- Features requiring multiple code changes across different components
- Changes that affect API endpoints, databases, or external services
- Features with user-facing UI/UX implications
- Refactoring projects with technical debt

### 2. Architectural Changes
- System design decisions
- Migration from one architecture to another
- Performance optimizations affecting multiple components
- Security hardening requiring structural changes

### 3. When Uncertainty or Risk is High
- Unknowns in requirements or implementation approach
- Dependencies on external APIs or services
- Breaking changes that need careful coordination
- Integration with legacy code

### 4. Before Any Implementation Begins
- **MANDATORY**: Always use the planner before writing code
- Ensures requirements are clarified upfront
- Identifies risks and dependencies early
- Gets user confirmation before proceeding

### 5. For Test-Driven Development Planning
- Planning test coverage strategy
- Breaking down features into testable units
- Designing integration test strategies

## What Information Is Needed for Effective Planning

### Essential Requirements

| Information | Purpose |
|-------------|---------|
| **Feature Description** | Clear statement of what needs to be built |
| **Success Criteria** | How will we know it's done? (acceptance criteria) |
| **Target Users/Audience** | Who is this for? What problem does it solve? |
| **Constraints** | Technical, time, resource limitations |
| **Existing Code Review** | What similar patterns exist in the codebase? |

### Detailed Input Checklist

- [ ] **Problem Statement**: What problem are we solving?
- [ ] **Goals/Objectives**: What does success look like?
- [ ] **Scope**: What's in scope vs out of scope?
- [ ] **Acceptance Criteria**: Specific, testable outcomes
- [ ] **Dependencies**: External APIs, services, libraries
- [ ] **Constraints**: Time, budget, technical limitations
- [ ] **Edge Cases**: What could go wrong? What are the boundaries?
- [ ] **Success Metrics**: How do we measure success?

### Codebase Context to Provide

- [ ] **Affected Files**: Which components, services, or modules
- [ ] **Existing Patterns**: Conventions, styles, architectures used
- [ ] **Test Coverage**: Current test coverage areas
- [ ] **Known Issues**: Technical debt, bugs, limitations
- [ ] **Integration Points**: How does this connect to existing systems?

## Template Structure for Feature Planning

### Plan Header

\`\`\`markdown
# Implementation Plan: [Feature Name]

## Overview
[2-3 sentence summary of the feature, problem it solves, and business value]

## Requirements
- [Requirement 1: Clear, specific description]
- [Requirement 2: Clear, specific description]
- [Requirement 3: Clear, specific description]

## Success Criteria
- [ ] Criterion 1: Measurable, testable outcome
- [ ] Criterion 2: Measurable, testable outcome
- [ ] Criterion 3: Measurable, testable outcome
\`\`\`

### Implementation Phases

\`\`\`markdown
### Phase 1: Foundation [Phase Name]
*Goal: Establish the base functionality that other phases depend on*

1. **[Step Name]** (File: path/to/file.ts)
   - Action: Specific action to take
   - Why: Reason for this step and business value
   - Dependencies: None / Requires step X from Phase 1
   - Risk: Low/Medium/High
   - Test: Unit test or verification step

2. **[Step Name]** (File: path/to/file.ts)
   ...

### Phase 2: Integration [Phase Name]
*Goal: Connect foundation to higher-level functionality*

1. **[Step Name]** (File: path/to/file.ts)
   - Action: Specific action to take
   - Why: Reason for this step
   - Dependencies: Requires Phase 1 completion
   - Risk: Low/Medium/High

### Phase 3: Polish [Phase Name]
*Goal: User experience, edge cases, and optimization*

1. **[Step Name]** (File: path/to/file.ts)
   ...
\`\`\`

### Dependencies Section

\`\`\`markdown
## Dependencies
- **External APIs**: [Names, endpoints, authentication requirements]
- **Internal Services**: [Other components, micro-services]
- **Libraries**: [npm packages, versions required]
- **Database Changes**: [Migrations, schema changes needed]
- **Environment Variables**: [Required config, defaults]
\`\`\`

### Risks Section

\`\`\`markdown
## Risks
- **HIGH**: [Critical risks that could block implementation entirely]
  - Mitigation: [How to address or workaround]
  
- **MEDIUM**: [Moderate risks to address before or during implementation]
  - Mitigation: [How to address]
  
- **LOW**: [Minor concerns or nice-to-have improvements]
  - Mitigation: [Optional improvements]
\`\`\`

### Complexity Estimation

\`\`\`markdown
## Estimated Complexity
- **Overall**: HIGH / MEDIUM / LOW
- **Time Estimate**: [X] hours/days
- **Complexity Drivers**: 
  - Number of files affected
  - API integration complexity
  - Edge case handling required
  - Test coverage needed
  - Dependency on external services
\`\`\`

### Confirmation Gate

\`\`\`markdown
**WAITING FOR CONFIRMATION**: Proceed with this plan? (yes/no/modify)

*Critical: Do NOT write any implementation code until the user explicitly confirms with "yes", "proceed", or similar affirmative response.*
\`\`\`

## Example: Well-Structured Plan

### Plan: Add User Authentication System

\`\`\`markdown
# Implementation Plan: User Authentication System

## Overview
Add secure user authentication with email/password login, registration, and password reset functionality. This forms the foundation for protected routes and user-specific features.

## Requirements
- User registration with email validation
- User login with secure password handling
- Password reset via email link
- Protected route middleware
- Remember me functionality (optional)

## Success Criteria
- [ ] Users can register with valid email and password
- [ ] Users can login with correct credentials
- [ ] Failed login attempts are logged and rate-limited
- [ ] Password reset emails send successfully
- [ ] Protected routes redirect unauthenticated users
- [ ] All authentication flows have 100% test coverage

## Architecture Changes
- **New File**: \`src/auth/auth.service.ts\` - Core authentication logic
- **New File**: \`src/auth/auth.controller.ts\` - API endpoints
- **Modified**: \`src/middleware/auth.middleware.ts\` - Add auth check middleware
- **Modified**: \`src/routes/user.routes.ts\` - Add auth routes
- **New File**: \`src/types/auth.types.ts\` - Type definitions

## Implementation Phases

### Phase 1: Foundation & Core Logic
*Goal: Implement core authentication service with secure password handling*

1. **Setup authentication service** (File: \`src/auth/auth.service.ts\`)
   - Action: Create service with registration, login, password reset methods
   - Why: Core logic needed for all auth flows
   - Dependencies: None
   - Risk: Medium (password hashing implementation)
   - Test: Unit test service methods with valid/invalid inputs

2. **Implement password hashing** (File: \`src/auth/auth.service.ts\`)
   - Action: Integrate bcrypt with salt rounds configuration
   - Why: Secure password storage is critical
   - Dependencies: bcrypt npm package
   - Risk: Medium (security implications if done incorrectly)
   - Test: Test hash and verify functions with various passwords

3. **Create authentication types** (File: \`src/types/auth.types.ts\`)
   - Action: Define User, AuthRequest, AuthResponse types
   - Why: Type safety across authentication flows
   - Dependencies: None
   - Risk: Low
   - Test: Type compilation check

### Phase 2: API Endpoints
*Goal: Expose authentication endpoints via REST API*

1. **Register endpoint** (File: \`src/auth/auth.controller.ts\`)
   - Action: Implement POST /api/auth/register endpoint
   - Why: Enable user registration through API
   - Dependencies: Phase 1 completion (auth.service)
   - Risk: Medium (validation, duplicate emails)
   - Test: Integration test registering user with valid/invalid data

2. **Login endpoint** (File: \`src/auth/auth.controller.ts\`)
   - Action: Implement POST /api/auth/login endpoint
   - Why: Enable user authentication through API
   - Dependencies: Phase 1 completion
   - Risk: Medium (password verification, token generation)
   - Test: Integration test logging in with correct/incorrect credentials

3. **Password reset endpoint** (File: \`src/auth/auth.controller.ts\`)
   - Action: Implement POST /api/auth/request-password-reset endpoint
   - Why: Allow users to reset forgotten passwords
   - Dependencies: Phase 1 completion
   - Risk: Low-Medium (email validation, token security)
   - Test: Integration test requesting password reset

### Phase 3: Middleware & Protection
*Goal: Protect routes and manage user sessions*

1. **Auth middleware** (File: \`src/middleware/auth.middleware.ts\`)
   - Action: Create middleware that checks authentication status
   - Why: Protect routes requiring login
   - Dependencies: Phase 1 completion
   - Risk: Low
   - Test: Test middleware with authenticated and unauthenticated requests

2. **Route protection** (File: \`src/routes/user.routes.ts\`)
   - Action: Apply auth middleware to protected routes
   - Why: Secure user-specific endpoints
   - Dependencies: Phase 3 step 1
   - Risk: Low
   - Test: E2E test accessing protected routes without/login

### Phase 4: Polish & Edge Cases
*Goal: Handle edge cases, improve UX, and optimize*

1. **Remember me functionality** (File: \`src/auth/auth.service.ts\`)
   - Action: Implement "remember me" cookie functionality
   - Why: Improve user experience for returning users
   - Dependencies: Phase 2 completion
   - Risk: Low
   - Test: Test remember me cookie persistence and clearing

2. **Account lockout** (File: \`src/auth/auth.service.ts\`)
   - Action: Implement failed attempt lockout after 5 tries
   - Why: Security measure against brute force attacks
   - Dependencies: Phase 2 completion
   - Risk: Low
   - Test: Test lockout behavior after 5 failed attempts

3. **Session management** (File: \`src/auth/auth.service.ts\`)
   - Action: Implement session expiration and renewal
   - Why: Security and resource management
   - Dependencies: Phase 2 completion
   - Risk: Low
   - Test: Test session expiration behavior

## Dependencies
- **External**: NPM packages: bcrypt (>=5.0.0), jsonwebtoken (>=9.0.0)
- **Internal**: Database schema migration for users table, email service configuration
- **Environment Variables**: JWT_SECRET, JWT_EXPIRES_IN, BCRYPT_SALT_ROUNDS

## Risks
- **HIGH**: Password hashing implementation - Mitigation: Use well-tested bcrypt library, security review
- **MEDIUM**: Email delivery for password reset - Mitigation: Use reliable email service, add fallback notifications
- **LOW**: Rate limiting implementation - Mitigation: Implement after core auth works

## Estimated Complexity
- **Overall**: MEDIUM
- **Time Estimate**: 5-7 days
- **Complexity Drivers**: 
  - 3 files new, 2 files modified
  - External API integration (email service)
  - 100% test coverage requirement for auth code
  - Security-sensitive code requiring careful implementation

**WAITING FOR CONFIRMATION**: Proceed with this plan? (yes/no/modify)
\`\`\`

## How to Break Down Complex Features into Phases

### Phase Breaking Strategy

#### 1. **Foundation First**
Phase 1: Core functionality that everything else depends on
Phase 2: Integration and connectivity
Phase 3: User experience and edge cases
Phase 4: Polish, optimization, and edge case handling

#### 2. **Dependency Mapping**
Identify dependencies between steps:

\`\`\`
Step A → Step B → Step C
          ↓     ↓
Step D → Step E
\`\`\`

Steps with no dependencies go first. Steps dependent on earlier steps wait for completion. Parallelizable steps can happen in same phase.

#### 3. **Testable Units**
Each phase should enable:

✅ Unit tests for that phase's code
✅ Integration tests connecting to previous phases
✅ Verification that foundation works before building on it

#### 4. **Risk-Based ordering**
- **High risk**: Do early when there's most time to fix
- **Low risk**: Can go later or be parallel
- **Blocking dependencies**: Must go first

#### 5. **Incremental Delivery**
Each phase should deliver:

✅ Working functionality (not just infrastructure)
✅ Verifiable results (tests passing)
✅ Potential to ship if needed (MVP approach)

### Practical Example: Breaking Down "Add Search Feature"

**Phase 1: Search Core**
- Implement search algorithm
- Create search data structure
- Basic search endpoint

**Phase 2: Frontend Integration**
- Search box UI component
- Display search results
- Loading states and empty states

**Phase 3: Advanced Features**
- Search filters
- Sorting options
- Saved searches
- Keyboard navigation

**Phase 4: Performance & Polish**
- Search performance optimization
- Caching strategy
- Accessibility improvements
- Error handling and edge cases

### Phase Review Checklist

Before moving to next phase:

- [ ] All tests for current phase pass
- [ ] No critical bugs outstanding
- [ ] Performance acceptable for current scope
- [ ] Documentation updated for phase completion
- [ ] Stakeholder sign-off (if applicable)
- [ ] Risks mitigated or accepted

## Best Practices for Using the Planner Agent

### 1. **Always Start with Clarification**
- Never plan without clear requirements
- Ask questions if anything is ambiguous
- Restate requirements back to confirm understanding

### 2. **Break Down Until Steps Are Actionable**
- Each step should be "doable" in 2-4 hours
- If a step is too large, break it down further
- Steps should have clear file paths and actions

### 3. **Identify Risks Early**
- Surface risks in planning phase, not implementation
- Include mitigation strategies for each risk
- Don't skip the risks section

### 4. **Plan for Testing**
- Consider testability during planning
- Identify what tests are needed for each phase
- Ensure 80%+ coverage target is achievable

### 5. **Get Confirmation Before Implementation**
- The planner's output MUST wait for user confirmation
- Never proceed without explicit "yes" or "proceed"
- Be prepared to modify the plan based on feedback

### 6. **Consider Incremental Delivery**
- Each phase should potentially shippable
- Can stop at any point and still have working functionality
- Reduces risk of large failed implementations

### 7. **Document Assumptions**
- List what you're assuming is true
- Note any unknowns that need clarification
- Makes it easier to adjust plan later

### 8. **Follow Existing Patterns**
- Match codebase conventions and styles
- Reference similar implementations when possible
- Maintain consistency with project standards

## Quick Reference: When to Apply Different Planning Approaches

| Scenario | Planning Approach |
|----------|-------------------|
| **Brand new feature** | Full phased plan with all 4+ phases |
| **Bug fix** | Simple 1-2 phase plan, focus on root cause and fix |
| **Refactoring** | Dependency mapping phase first, then refactor phases |
| **Performance optimization** | Measurement phase, optimization phases, validation phase |
| **Security update** | Risk assessment first, then incremental security phases |
| **API integration** | Contract definition, then integration, then testing phases |

## Related Skills & Agents

- **`tdd-workflow`** - Use with planner for test-driven feature planning
- **`security-review`** - For security-sensitive planning
- **`architect`** - For architectural planning and design decisions
- **`code-reviewer`** - To validate plans against code quality standards
- **`planner`** - The agent itself (this skill is about using it effectively)

---

**Today's date**: Documentation generated for planning framework usage

*This skill demonstrates how to effectively use the planner agent for feature planning, risk assessment, and phased implementation. Follow the template structure and best practices to create comprehensive, actionable plans that enable confident implementation.*
