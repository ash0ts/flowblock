import { defaultGear, defaultIntent, defaultScene } from "./defaults";
import { compilePlan } from "./engine";

// The original verification receipt predates a recipe field. Keep the sample
// bound to the same plan constructor as the media smoke test that produced it.
export function syntheticHold() {
  return compilePlan(defaultScene, defaultGear, defaultIntent, "hero-hold");
}
