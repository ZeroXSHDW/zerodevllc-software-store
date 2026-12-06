/**
 * ECC Custom Tools for OpenCode
 *
 * Only the tools below are registered in ecc-hooks.ts.
 * Other tool files exist for potential future integration or direct use.
 */

// Active tools (registered in plugins/ecc-hooks.ts via ctx.tool.transform)
export { default as changedFiles } from "./changed-files.ts"
export { default as dependencyAnalyzer } from "./dependency-analyzer.ts"
