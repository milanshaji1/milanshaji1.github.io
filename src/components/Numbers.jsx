import { numbers } from "../content.js";
import { figure } from "./format.js";

export default function Numbers() {
  return (
    <section id="numbers" className="invert" style={wrap}>
      <div className="shell">
        <h2 className="mono section-label">the numbers</h2>
        <div className="numbers-grid">
          {numbers.map((n) => (
            <div key={n.label} style={cell}>
              <span style={value}>{figure(n)}</span>
              <span className="mono">{n.label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const wrap = { padding: "10vh 0 14vh" };
const cell = {
  background: "var(--bg)",
  padding: "26px 22px 22px",
  display: "grid",
  gap: 6,
  alignContent: "start",
};
const value = {
  fontWeight: 300,
  fontSize: "clamp(2rem, 4vw, 2.9rem)",
  lineHeight: 1.05,
  letterSpacing: "-0.01em",
};
