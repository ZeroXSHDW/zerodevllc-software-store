# Planning Template for ECC Projects

## When to Use the Planner Agent
- Complex feature implementations across multiple agents/skills/commands
- Architectural changes affecting the codebase structure
- Breaking down large tasks into manageable phases
- Planning releases or major version updates

## Planning Information Needed

### 1. Scope Definition
- What problem are we solving?
- Which components are affected (agents, skills, commands, hooks)?
- What are the success criteria?

### 2. Dependencies
- Related agents/skills/commands that must be updated
- MCP configurations that need synchronization
- Documentation that needs updating
- Cross-harness compatibility (Codex/Cursor)

### 3. Phasing
Break down into:
- **Phase 1**: Core implementation
- **Phase 2**: Integration and testing
- **Phase 3**: Documentation and cross-harness updates
- **Phase 4**: Release preparation

## Plan Template Structure

```markdown
---
type: plan
scope: [agents|skills|commands|hooks|all]
description: Brief description of the plan
estimated_effort: [small|medium|large|xlarge]
---

## Summary
What this plan encompasses and why it's needed.

## Affected Components
- Agents: list relevant agents
- Skills: list relevant skills
- Commands: list relevant commands
- Hooks: list relevant hooks

## Phases

### Phase 1: Foundation
- Core implementation details
- Required changes to package.json, manifests, etc.
- Dependencies to install or update

### Phase 2: Integration
- Wiring up new components
- Catalog synchronization
- Command registry updates
- Cross-harness updates (Codex/Cursor)

### Phase 3: Documentation
- README updates
- Command/agent/skill maps
- Release notes
- Tutorials or guides

### Phase 4: Release
- Version bumping
- Changelog generation
- Artifact packaging
- Registry publication

## Success Criteria
- [ ] All tests pass with 80%+ coverage
- [ ] No security vulnerabilities
- [ ] Cross-harness compatibility verified
- [ ] Documentation updated
- [ ] All surfaces wired correctly

## Risks and Mitigations
| Risk | Mitigation |
|------|-----------|
| ... | ... |
```

## Example: Adding a New Skill

```markdown
---
type: plan
scope: skills
description: Add rust-patterns skill for Rust code review
estimated_effort: medium
---

## Summary
Add a new rust-patterns skill to help Claude Code review Rust projects effectively.

## Affected Components
- Skills: rust-patterns
- Commands: (potentially /rust-review)
- MCP configs: (may need updates)

## Phases

### Phase 1: Foundation
- Create `skills/rust-patterns/SKILL.md` with proper frontmatter
- Ensure `name:` matches directory name
- Add description as folded scalar (not block scalar)

### Phase 2: Integration
- Register skill in skill catalog
- Update `agents/openai.yaml` if needed for Codex
- Update `.cursor/skills/` if needed for Cursor
- Run `npm run catalog:sync`

### Phase 3: Documentation
- Update `README.md` skills table
- Update `COMMANDS-QUICK-REF.md` if applicable
- Update `docs/COMMAND-AGENT-MAP.md`

### Phase 3: Testing
- Test skill auto-activation
- Verify 80%+ coverage if adding tests
- Check no sensitive data in skill

## Success Criteria
- Skill loads correctly in Claude Code
- All format guidelines followed
- No API keys or sensitive data exposed
- Cross-harness parity maintained
```