/**
 * Check Coverage Tool
 *
 * Custom OpenCode tool to analyze test coverage and report on gaps.
 * Supports common coverage report formats.
 */
import { tool } from "./tool.js"
import * as path from "path"
import * as fs from "fs"

interface CoverageFile {
  file: string
  percentage: number
  lines: { total: number; covered: number }
}

interface CoverageData {
  total: { lines: { total: number; covered: number } }
  files: CoverageFile[]
}

const checkCoverageTool = tool({
  description:
    "Check test coverage against a threshold and identify files with low coverage. Reads coverage reports from common locations.",
  args: {
    threshold: tool
      .schema
      .number()
      .optional()
      .describe("Minimum coverage percentage required (default: 80)"),
    showUncovered: tool
      .schema
      .boolean()
      .optional()
      .describe("Show list of uncovered files (default: true)"),
    format: tool
      .schema
      .enum(["summary", "detailed", "json"])
      .optional()
      .describe("Output format (default: summary)"),
  },
  async execute(args, context) {
    const threshold = args.threshold ?? 80
    const showUncovered = args.showUncovered ?? true
    const format = args.format ?? "summary"
    const cwd = context.worktree || context.directory

    // Look for coverage reports
    const coveragePaths = [
      "coverage/coverage-summary.json",
      "coverage/lcov-report/index.html",
      "coverage/coverage-final.json",
      ".nyc_output/coverage.json",
    ]

    let coverageData: CoverageData | null = null
    let coverageFile: string | null = null

    for (const coveragePath of coveragePaths) {
      const fullPath = path.join(cwd, coveragePath)
      if (fs.existsSync(fullPath) && coveragePath.endsWith(".json")) {
        try {
          const content = JSON.parse(fs.readFileSync(fullPath, "utf-8"))
          coverageData = parseCoverageData(content as Record<string, any>)
          coverageFile = coveragePath
          break
        } catch {
          // Continue to next file
        }
      }
    }

    if (!coverageData) {
      return JSON.stringify({
        success: false,
        error: "No coverage report found",
        suggestion: "Run tests with coverage first: npm test -- --coverage",
        searchedPaths: coveragePaths,
      })
    }

    const totalPercentage = coverageData.total.lines.total > 0
      ? (coverageData.total.lines.covered / coverageData.total.lines.total) * 100
      : 100

    const passedCoverage = totalPercentage >= threshold
    const uncoveredFiles = coverageData.files.filter((f) => f.percentage < threshold)

    const result: Record<string, any> = {
      success: passedCoverage,
      threshold,
      coverageFile,
      total: {
        percentage: totalPercentage,
        lines: coverageData.total.lines.total,
        covered: coverageData.total.lines.covered,
      },
      passed: passedCoverage,
    }

    if (format === "detailed" || (showUncovered && uncoveredFiles.length > 0)) {
      result.uncoveredFiles = uncoveredFiles.slice(0, 20) // Limit to 20 files
      result.uncoveredCount = uncoveredFiles.length
    }

    if (format === "json") {
      result.rawData = coverageData
    }

    if (!passedCoverage) {
      result.suggestion = `Coverage is ${totalPercentage.toFixed(1)}% which is below the ${threshold}% threshold. Focus on these files:\n${uncoveredFiles
        .slice(0, 5)
        .map((f) => `- ${f.file}: ${f.percentage.toFixed(1)}%`)
        .join("\n")}`
    }

    return JSON.stringify(result)
  },
})

export default checkCoverageTool

function parseCoverageData(data: Record<string, any>): CoverageData {
  // Handle istanbul/nyc format
  if (typeof data === "object" && data !== null && "total" in data) {
    const istanbulData = data
    const total = istanbulData.total
    const files: CoverageFile[] = []

    for (const [key, value] of Object.entries(istanbulData)) {
      if (key !== "total" && typeof value === "object" && value !== null) {
        const fileData = value as Record<string, any>
        if (fileData.lines) {
          files.push({
            file: key,
            lines: { total: fileData.lines.total, covered: fileData.lines.covered },
            percentage: fileData.lines.total > 0
              ? (fileData.lines.covered / fileData.lines.total) * 100
              : 100,
          })
        }
      }
    }

    return {
      total: {
        lines: { total: total.lines?.total || 0, covered: total.lines?.covered || 0 },
      },
      files,
    }
  }

  // Default empty result
  return {
    total: { lines: { total: 0, covered: 0 } },
    files: [],
  }
}