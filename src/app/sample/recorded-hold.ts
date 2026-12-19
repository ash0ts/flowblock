import { syntheticHold } from "../../domain/synthetic-hold";
import receipt from "../../../docs/verification-api.json";

// Only these presentation fields may cross into the example and static export.
export function recordedHold(record = receipt, plan = syntheticHold()) {
  const { fixture, revision, firstAnalysis, secondAnalysis } = record;
  if (
    record.schemaVersion !== "1.0" ||
    plan.id !== "plan-a8629db03d490aa3066833e4bf803927" ||
    plan.recipeId !== "hero-hold" ||
    plan.path.kind !== "hold" ||
    !plan.validation.valid ||
    plan.durationSeconds !== revision.beforeSeconds ||
    revision.beforeSeconds !== 8 ||
    revision.afterSeconds !== 5 ||
    revision.afterSeconds !== fixture.durationSeconds ||
    revision.accepted !== true ||
    revision.feasible !== true ||
    revision.changedParameters.length !== 1 ||
    revision.changedParameters[0] !== "durationSeconds" ||
    fixture.label !== "SYNTHETIC PIPELINE FIXTURE" ||
    fixture.creatorFootage !== false ||
    fixture.sameVideoReplayed !== true ||
    fixture.sha256 !==
      "c84230474f667d223232f1f6b68c6d3091f6b6eb1dce5c1bf5592f8a2c190b10" ||
    fixture.sampledFrames !== 75 ||
    firstAnalysis.findingKinds.length !== 1 ||
    firstAnalysis.findingKinds[0] !== "duration" ||
    secondAnalysis.durationFindingRemoved !== true ||
    secondAnalysis.findingKinds.length !== 0
  )
    throw new Error("The recording does not match the synthetic hero hold.");

  function pass(analysis: typeof firstAnalysis, durationSeconds: number) {
    const { coverage } = analysis;
    if (
      analysis.realInference !== true ||
      coverage.needsReview !== false ||
      coverage.measuredFrames !== fixture.sampledFrames ||
      coverage.expectedFrames !== fixture.sampledFrames ||
      coverage.measuredFraction !== 1 ||
      coverage.missingFrames !== 0 ||
      coverage.uncertainFrames !== 0 ||
      coverage.intentionallyHiddenFrames !== 0
    ) {
      throw new Error("The recording has incomplete frame coverage.");
    }
    return {
      durationSeconds,
      measuredFrames: coverage.measuredFrames,
      findingKinds: [...analysis.findingKinds],
    };
  }

  return {
    recipeId: plan.recipeId,
    sameInput: fixture.sameVideoReplayed,
    synthetic: true,
    before: pass(firstAnalysis, revision.beforeSeconds),
    after: pass(secondAnalysis, revision.afterSeconds),
  };
}
