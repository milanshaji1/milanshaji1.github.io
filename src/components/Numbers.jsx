import { numbers } from "../content.js";

export default function Numbers() {
  return (
    <section id="numbers" className="invert" style={wrap}>
      <div className="shell">
        <h2 className="mono section-label">results, with sources</h2>
        <div className="numbers-grid">
          {numbers.map(({ value, label, source }) => (
            <div key={label} style={cell}>
              <span style={figure}>{value}</span>
              <span className="mono">{label}</span>
              <a className="mono" href={source} rel="noopener" style={link} aria-label={`Source for ${value}`}>
                source →
              </a>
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
  gridTemplateRows: "auto 1fr auto",
};
const link = { justifySelf: "start", padding: "6px 0", color: "var(--fg)" };
const figure = {
  fontWeight: 300,
  fontSize: "clamp(2rem, 4vw, 2.9rem)",
  lineHeight: 1.05,
  letterSpacing: "-0.01em",
};
