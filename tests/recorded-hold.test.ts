import { describe, expect, it } from "vitest";
import receipt from "../docs/verification-api.json";
import { recordedHold } from "../src/app/sample/recorded-hold";
import {
  compilePlan,
  defaultGear,
  defaultIntent,
  defaultScene,
} from "../src/domain";

describe("recorded synthetic hold", () => {
  it("projects only the two recorded timing passes", () => {
    expect(recordedHold()).toStrictEqual({
      recipeId: "hero-hold",
      sameInput: true,
      synthetic: true,
      before: {
        durationSeconds: 8,
        measuredFrames: 75,
        findingKinds: ["duration"],
      },
      after: { durationSeconds: 5, measuredFrames: 75, findingKinds: [] },
    });
  });
  it("does not attribute a hold to the orbit study", () => {
    const orbit = compilePlan(
      defaultScene,
      defaultGear,
      defaultIntent,
      "quarter-orbit",
    );
    expect(() => recordedHold(receipt, orbit)).toThrow(/hero hold/);
  });
  it("withholds a different hold with matching duration", () => {
    const other = compilePlan(
      defaultScene,
      { ...defaultGear, lens: { kind: "equivalent", focalLengthMm: 35 } },
      defaultIntent,
      "hero-hold",
    );
    expect(() => recordedHold(receipt, other)).toThrow(/hero hold/);
  });
  it.each([
    "digest",
    "input",
    "footage",
    "extra change",
    "before",
    "after",
    "mismatch",
    "finding",
  ])("withholds inconsistent %s evidence", (fault) => {
    const data = structuredClone(receipt);
    if (fault === "digest") data.fixture.sha256 = "0".repeat(64);
    if (fault === "input") data.fixture.sameVideoReplayed = false;
    if (fault === "footage") data.fixture.creatorFootage = true;
    if (fault === "extra change") data.revision.changedParameters.push("lens");
    if (fault === "before") data.firstAnalysis.coverage.measuredFrames--;
    if (fault === "after") data.secondAnalysis.coverage.measuredFrames--;
    if (fault === "mismatch")
      data.secondAnalysis.durationFindingRemoved = false;
    if (fault === "finding") data.firstAnalysis.findingKinds = ["framing"];
    expect(() => recordedHold(data)).toThrow();
  });
});
