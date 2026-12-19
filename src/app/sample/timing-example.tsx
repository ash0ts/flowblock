import { recordedHold } from "./recorded-hold";
import styles from "./timing.module.css";

export function TimingExample() {
  const { before, after } = recordedHold();

  return (
    <section className={styles.example} aria-labelledby="hold-heading">
      <p>Recorded example · Synthetic footage</p>
      <h2 id="hold-heading">Hero hold</h2>
      <p>
        This shot keeps the camera still. The same {after.durationSeconds}
        -second clip was measured twice. Only the planned duration changed.
      </p>
      <details>
        <summary>
          <span className={styles.apply}>
            Apply {after.durationSeconds}-second timing
          </span>
          <span className={styles.reset}>
            Restore {before.durationSeconds}-second timing
          </span>
        </summary>
        <p>
          The shorter plan matches the original clip. This measures timing
          agreement only. The footage did not change.
        </p>
      </details>
      <table>
        <caption>Recorded checks for the same clip</caption>
        <thead>
          <tr>
            <th scope="col">Plan</th>
            <th scope="col">Measured frames</th>
            <th scope="col">Finding</th>
          </tr>
        </thead>
        <tbody>
          {[before, after].map((pass, index) => (
            <tr key={pass.durationSeconds}>
              <th scope="row">
                {pass.durationSeconds} s
                <span className={index === 0 ? styles.apply : styles.reset}>
                  {" "}
                  · Selected
                </span>
              </th>
              <td>{pass.measuredFrames}</td>
              <td>
                {pass.findingKinds.includes("duration")
                  ? "Duration mismatch"
                  : "No findings"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
