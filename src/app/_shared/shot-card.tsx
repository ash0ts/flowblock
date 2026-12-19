import Link from "next/link";
import type { PlanVersion } from "@/domain";
export function ShotCard({
  plan,
  label,
  children,
  renderDiagram,
}: {
  renderDiagram?: (
    diagram: React.ReactNode,
    viewBox: string,
  ) => React.ReactNode;
  children?: React.ReactNode;
  plan: PlanVersion;
  label: string;
}) {
  const xs = plan.scene.boundary.map((p) => p.x),
    zs = plan.scene.boundary.map((p) => p.z);
  const minX = Math.min(...xs),
    minZ = Math.min(...zs),
    w = Math.max(...xs) - minX,
    h = Math.max(...zs) - minZ;
  const floorPoint = (point: { x: number; z: number }) =>
    `x ${point.x.toFixed(2)} m, z ${point.z.toFixed(2)} m`;
  const viewBox = `${minX - 0.3} ${minZ - 0.3} ${w + 0.6} ${h + 0.6}`;
  const diagram = (
    <svg
      viewBox={viewBox}
      role="img"
      aria-label="Overhead shot plan"
      aria-describedby="shot-path shot-limits"
      style={{
        width: "100%",
        maxHeight: 520,
        background: "#f4f1e9",
        borderRadius: 16,
      }}
    >
      <polygon
        points={plan.scene.boundary.map((p) => `${p.x},${p.z}`).join(" ")}
        fill="none"
        stroke="#8c948b"
        strokeWidth=".025"
      />
      {plan.scene.obstacles.map((o) => (
        <rect
          key={o.id}
          x={o.center.x - o.width / 2}
          y={o.center.z - o.depth / 2}
          width={o.width}
          height={o.depth}
          transform={`rotate(${o.yawDeg} ${o.center.x} ${o.center.z})`}
          fill="#dcd9cf"
          stroke="#a3a398"
          strokeWidth=".025"
        />
      ))}
      <polyline
        points={plan.keyframes
          .map((k) => `${k.position.x},${k.position.z}`)
          .join(" ")}
        fill="none"
        stroke="#245d4e"
        strokeWidth=".05"
        strokeDasharray=".12 .09"
      />
      <circle
        cx={plan.path.start.x}
        cy={plan.path.start.z}
        r=".09"
        fill="#245d4e"
      />
      <rect
        x={plan.path.end.x - 0.08}
        y={plan.path.end.z - 0.08}
        width=".16"
        height=".16"
        fill="#245d4e"
      />
      <circle
        cx={plan.scene.subject.center.x}
        cy={plan.scene.subject.center.z}
        r=".13"
        fill="#c36e43"
      />
    </svg>
  );
  return (
    <main
      style={{
        maxWidth: 900,
        margin: "12px auto",
        padding: 24,
        display: "grid",
        gridTemplateColumns: "minmax(0, 1fr)",
        gap: 12,
        fontSize: 15,
      }}
    >
      <Link href="/" prefetch={false}>
        FlowBlock · Open the planner
      </Link>
      <p>{label} · Read only</p>
      <h1>{plan.name}</h1>
      <p>{plan.intent.brief}</p>
      <p>
        {plan.validation.valid
          ? "Validated against the supplied geometry"
          : "This draft needs adjustment"}{" "}
        · {plan.durationSeconds}s · {plan.gear.lens.focalLengthMm}mm
      </p>
      {renderDiagram ? renderDiagram(diagram, viewBox) : diagram}
      <p id="shot-path">
        Start at the green circle ({floorPoint(plan.path.start)}). Follow the
        dashed path for {plan.arcLength.toFixed(2)} m to the green square (
        {floorPoint(plan.path.end)}). The orange circle marks the subject.
        Camera height is {plan.cameraHeight.toFixed(2)} m.
      </p>
      <p id="shot-limits">
        The outline and gray obstacles come from the supplied measurements.
        Check the actual space and clearance before rehearsing. This diagram
        cannot establish physical safety.
      </p>
      <ul>
        {plan.validation.violations.map((v, i) => (
          <li key={i}>{v.message}</li>
        ))}
      </ul>
      <p>Footage is private and is not included in this card.</p>
      {children}
    </main>
  );
}
