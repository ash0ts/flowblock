import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";
import { generationRuntime } from "../training/experiments/next/build";
import { runtimeHashes } from "../training/experiments/next/run";
import { transportSettings } from "../training/experiments/next/transport";
import { loadEvaluationRuntime } from "../training/runtime";

describe("live evaluation provenance", () => {
  it("records the same planner dependencies for generation, inference and product evaluation", async () => {
    const [snapshot, run, product, frozen] = await Promise.all([
      generationRuntime(),
      runtimeHashes(),
      loadEvaluationRuntime("product"),
      loadEvaluationRuntime("frozen-v1"),
    ]);
    for (const path of [
      "src/server/bounded-json.ts",
      "src/server/planner-feedback.ts",
      "src/server/planner-actions.ts",
      "src/server/workflow-telemetry.ts",
      "src/domain/index.ts",
      "src/domain/take-analysis.ts",
      "bun.lock",
    ]) {
      const bytes = await readFile(path, "utf8");
      const digest = createHash("sha256").update(bytes).digest("hex");
      expect(snapshot.sources[path]).toBe(bytes);
      expect(snapshot.sourceHashes[path]).toBe(digest);
      expect(run[path]).toBe(digest);
      expect(product.sourceHashes[path]).toBe(digest);
    }
    expect(Object.keys(frozen.sourceHashes)).toEqual([
      "src/server/planner.ts",
      "src/domain/engine.ts",
      "src/domain/contracts.ts",
      "training/evaluation.ts",
    ]);
  });

  it("reports the installed transport version matching the pinned dependency", async () => {
    const pkg = JSON.parse(await readFile("package.json", "utf8"));
    expect(transportSettings.undiciVersion).toBe(pkg.devDependencies.undici);
  });
});
