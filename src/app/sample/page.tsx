import { Rehearsal } from "./rehearsal";
import { TimingExample } from "./timing-example";
import {
  defaultScene,
  defaultGear,
  defaultIntent,
  compilePlan,
} from "@/domain";
import { ShotCard } from "@/app/_shared/shot-card";
export default function SamplePage() {
  const plan = compilePlan(
    defaultScene,
    defaultGear,
    defaultIntent,
    "quarter-orbit",
  );
  const frames = plan.keyframes.map(
    ({ timeSeconds, position, operator, framingBox }) => ({
      timeSeconds,
      x: position.x,
      z: position.z,
      operatorX: operator.x,
      operatorZ: operator.z,
      framingBox,
    }),
  );
  return (
    <ShotCard
      plan={plan}
      renderDiagram={(diagram, viewBox) => (
        <Rehearsal frames={frames} viewBox={viewBox}>
          {diagram}
        </Rehearsal>
      )}
      label="Sample product study"
    >
      <TimingExample />
    </ShotCard>
  );
}
