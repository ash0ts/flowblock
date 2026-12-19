// Live evaluations and dataset snapshots must cover the same planner code.
// Historical v1 comparisons retain their original, smaller manifest.
export const livePlannerSources = [
  "training/live-planner-sources.ts",
  "src/server/planner.ts",
  "src/server/bounded-json.ts",
  "src/server/coordinator-runtime.ts",
  "src/server/planner-actions.ts",
  "src/server/planner-feedback.ts",
  "src/server/workflow-telemetry.ts",
  "src/domain/index.ts",
  "src/domain/contracts.ts",
  "src/domain/defaults.ts",
  "src/domain/geometry.ts",
  "src/domain/engine.ts",
  "src/domain/take-analysis.ts",
  "package.json",
  "bun.lock",
] as const;
