"use client";

import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import type { PlanSample } from "@/domain";
import styles from "./rehearsal.module.css";

type Mark = Pick<PlanSample, "timeSeconds" | "framingBox"> & {
  x: number;
  z: number;
  operatorX: number;
  operatorZ: number;
};
const subscribe = () => () => {};
const seconds = (frame: Mark) => frame.timeSeconds.toFixed(1) + " s";

// A schematic of this study's cylindrical product. The guide is the engine's
// projected bounding box. The label is a cue for which face is visible.
function Finder({ frame }: { frame: Mark }) {
  const box = frame.framingBox;
  const bearing = Math.atan2(frame.x, frame.z);
  const cx = box.centerX * 640,
    cy = box.centerY * 360;
  const width = box.width * 640,
    height = box.height * 360;
  const table = cy + height / 2;
  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label="Illustrated bottle inside the planned frame"
    >
      <defs>
        <linearGradient id="paper" x2=".85" y2="1">
          <stop stopColor="#a6b39b" />
          <stop offset="1" stopColor="#f1e6c9" />
        </linearGradient>
        <linearGradient id="clay">
          <stop stopColor="#864831" />
          <stop offset=".35" stopColor="#be6842" />
          <stop offset=".82" stopColor="#ed9e6a" />
          <stop offset="1" stopColor="#cf7952" />
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#paper)" />
      <path d={`M0 ${table - 32} H640 V360 H0Z`} fill="#e9dcc0" />
      <path
        d="M213 0V360M427 0V360M0 120H640M0 240H640"
        stroke="white"
        opacity=".48"
      />
      <ellipse
        cx={cx - 41}
        cy={table - 3}
        rx="84"
        ry="9"
        fill="#716a4c"
        opacity=".27"
      />
      <g transform={`translate(${cx} ${cy}) scale(${height / 160})`}>
        <path
          d="M-16-77H16V-51Q16-42 31-36Q45-29 45-11V68Q45 80 0 80T-45 68V-11Q-45-29-31-36Q-16-42-16-51Z"
          fill="url(#clay)"
        />
        <ellipse
          cy="-77"
          rx="16"
          ry="3"
          fill="#7f402b"
          stroke="#ecaa7b"
          strokeWidth="2"
        />
        <g
          transform={`translate(${-44 * Math.sin(bearing)} 20) scale(${Math.cos(bearing)} 1)`}
        >
          <rect x="-22" y="-27" width="44" height="54" rx="2" fill="#faf1d9" />
          <path
            d="M-13 5L0-15L13 5ZM-12 13H12"
            fill="none"
            stroke="#213e2b"
            strokeWidth="3"
          />
        </g>
      </g>
      <rect
        x={cx - width / 2}
        y={cy - height / 2}
        width={width}
        height={height}
        fill="none"
        stroke="#274532"
        strokeWidth="1.5"
        strokeDasharray="6 4"
      />
      <path
        d="M23 49V23H49M591 23H617V49M617 311V337H591M49 337H23V311"
        stroke="#244d3a"
        strokeWidth="3"
        fill="none"
      />
    </svg>
  );
}

export function Rehearsal({
  frames,
  viewBox,
  children,
}: {
  frames: Mark[];
  viewBox: string;
  children: ReactNode;
}) {
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [index, setIndex] = useState(0);
  const [start, setStart] = useState<number | null>(null);
  const playing = start !== null;
  const last = frames.length - 1;
  const frame = frames[index];
  const marks = [0, Math.round(last / 2), last];

  useEffect(() => {
    if (start === null) return;
    const pause = () => {
      if (document.hidden) setStart(null);
    };
    document.addEventListener("visibilitychange", pause);
    let request: number;
    let current = start;
    const origin = performance.now() - 1000 * frames[start].timeSeconds;
    const tick = (now: number) => {
      const elapsed = (now - origin) / 1000;
      let next = current;
      while (next < last && frames[next + 1].timeSeconds <= elapsed) next++;
      if (current !== next) {
        current = next;
        setIndex(current);
      }
      if (current === last) setStart(null);
      else request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(request);
      document.removeEventListener("visibilitychange", pause);
    };
  }, [start, frames, last]);

  function seek(next: number) {
    setStart(null);
    setIndex(next);
  }
  return (
    <section className={styles.study} aria-label="Rehearse the shot">
      <div className={styles.views}>
        <div className={styles.map}>
          {children}
          <svg viewBox={viewBox} aria-hidden="true">
            <path
              d={`M0 0L${frame.x} ${frame.z}L${frame.operatorX} ${frame.operatorZ}`}
              stroke="#253d34"
              strokeWidth=".045"
              fill="none"
            />
            <circle
              cx={frame.operatorX}
              cy={frame.operatorZ}
              r=".21"
              fill="#fff"
              stroke="#253d34"
              strokeWidth=".055"
            />
            <circle
              cx={frame.x}
              cy={frame.z}
              r=".14"
              fill="#172e25"
              stroke="#fff"
              strokeWidth=".045"
            />
          </svg>
        </div>
        <Finder frame={frame} />
      </div>
      {ready && (
        <div className={styles.controls}>
          <button
            type="button"
            onClick={() => {
              if (index === last) setIndex(0);
              setStart(playing ? null : index === last ? 0 : index);
            }}
          >
            {playing ? "Pause" : index === last ? "Replay" : "Rehearse"}
          </button>
          <input
            type="range"
            aria-label="Rehearsal time"
            min="0"
            max={last}
            step="1"
            value={index}
            aria-valuetext={seconds(frame)}
            onChange={(e) => seek(e.currentTarget.valueAsNumber)}
          />
          <span>{seconds(frame)}</span>
        </div>
      )}
      <p>
        Move from left to right. Keep the bottle centered and watch its label
        turn toward you at the midpoint. The white circle marks the operator
        behind the camera. The dashed box shows the planned framing. The bottle
        is an illustration.
      </p>
      <div className={styles.marks}>
        {marks.map((i, n) => {
          const point = frames[i];
          const cue = (
            <>
              <strong>
                {["Start", "Midpoint", "Finish"][n]} · {seconds(point)}
              </strong>
              <span>
                x {point.x.toFixed(2)} m · z {point.z.toFixed(2)} m
              </span>
              <span>
                {(point.framingBox.height * 100).toFixed(1)}% of frame height
              </span>
            </>
          );
          return ready ? (
            <button
              type="button"
              key={i}
              onClick={() => seek(i)}
              aria-pressed={i === index}
            >
              {cue}
            </button>
          ) : (
            <div key={i}>{cue}</div>
          );
        })}
      </div>
    </section>
  );
}
