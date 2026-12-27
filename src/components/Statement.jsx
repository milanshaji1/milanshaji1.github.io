import { statement } from "../content.js";
import { Magnetic } from "./bits.jsx";

export default function Statement() {
  return (
    <section style={wrap}>
      <div className="shell statement-grid">
        <h2 style={main}>{statement.main}</h2>
        <div>
          <p style={aside}>{statement.aside}</p>
          <Magnetic strength={0.25}>
            <a className="circle-btn" href="#info">
              info ↓
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}

const wrap = { padding: "18vh 0 14vh" };
const main = {
  fontFamily: "var(--font-body)",
  fontWeight: 400,
  fontSize: "clamp(1.7rem, 3.6vw, 3.1rem)",
  lineHeight: 1.25,
  letterSpacing: "-0.01em",
  maxWidth: "22ch",
  textWrap: "balance",
};
const aside = {
  fontSize: "0.9rem",
  lineHeight: 1.8,
  color: "var(--dim)",
  maxWidth: "30ch",
  marginBottom: 26,
};
