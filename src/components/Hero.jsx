import { useEffect, useState } from "react";
import { person } from "../content.js";
import { RollingLink } from "./bits.jsx";
import { ResumeLink } from "./ResumeViewer.jsx";

const NAV = [
  ["Work", "#work"],
  ["Numbers", "#numbers"],
  ["Info", "#info"],
  ["Contact", "#contact"],
];

/* Two of these side by side, moved left by the width of one, repeat for ever. */
const NAMES = `${person.name} · `.repeat(3);

/* Yamada marks the current page with a dot. Here it follows whichever
   section is in view. */
function useActiveSection() {
  const [active, setActive] = useState("");
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive("#" + entry.target.id);
        }
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    for (const [, href] of NAV) observer.observe(document.querySelector(href));
    return () => observer.disconnect();
  }, []);
  return active;
}

/* Yamada's quiet identity and nav column on the left, what I'm looking for on
   the right, and Snellenberg's giant scrolling name and turning badge
   underneath. The parts wait behind the opening, then rise into place as it
   lifts. */
export default function Hero({ opening }) {
  const active = useActiveSection();
  const stage = opening === "counting" ? " waiting" : opening ? " arriving" : "";

  return (
    <section id="top" className={"hero" + stage} aria-label="Introduction">
      <div className="shell hero-grid">
        <div>
          <header>
            <h1 style={name}>{person.name}</h1>
            <p className="mono">{person.role}</p>
          </header>
          <nav className="hero-nav" aria-label="Site">
            {NAV.map(([label, href]) => (
              <span key={href} className={"nav-item" + (active === href ? " active" : "")}>
                <span className="nav-dot" aria-hidden="true" />
                <RollingLink href={href} style={navLink}>
                  {label}
                </RollingLink>
              </span>
            ))}
          </nav>
        </div>

        <div className="hero-intro">
          <p style={intro}>{person.intro}</p>
          <p className="mono" style={facts}>
            {person.facts.map((line) => (
              <span key={line} style={{ display: "block" }}>{line}</span>
            ))}
          </p>
          <div style={links}>
            <ResumeLink className="pill small blue">Resume</ResumeLink>
            <a className="pill small" href={person.linkedin} rel="noopener">LinkedIn</a>
            <a className="pill small" href={person.github} rel="noopener">GitHub</a>
          </div>
        </div>
      </div>

      <div className="hero-marquee" style={marquee}>
        <div className="marquee-track" aria-hidden="true" style={track}>
          <span style={bigName}>{NAMES}</span>
          <span style={bigName}>{NAMES}</span>
        </div>
        <a href="#work" style={badge} aria-label={person.badgeText}>
          <svg className="badge-ring" aria-hidden="true" viewBox="0 0 100 100" style={badgeRing}>
            <defs>
              <path id="badge-circle" d="M50,50 m-37,0 a37,37 0 1,1 74,0 a37,37 0 1,1 -74,0" />
            </defs>
            <text style={{ fontSize: 8.6, letterSpacing: 1.7, fill: "var(--bg)", fontFamily: "var(--font-mono)" }}>
              <textPath href="#badge-circle" textLength="220" lengthAdjust="spacing">
                {person.badgeText} · {person.badgeText} ·
              </textPath>
            </text>
          </svg>
          <span style={badgeArrow} aria-hidden="true">↓</span>
        </a>
      </div>
      <p className="mono hero-copyright" aria-hidden="true">© {person.name.toLowerCase()}</p>
    </section>
  );
}

const name = {
  fontWeight: 300,
  fontSize: "clamp(1.6rem, 3vw, 2.1rem)",
  letterSpacing: "0.01em",
  lineHeight: 1.2,
};
const navLink = {
  fontSize: "1.02rem",
  color: "var(--fg)",
};
const intro = {
  fontWeight: 300,
  fontSize: "clamp(1.35rem, 2.3vw, 2.05rem)",
  lineHeight: 1.35,
  letterSpacing: "-0.005em",
  maxWidth: "32ch",
  textWrap: "pretty",
};
const facts = { marginTop: 20, fontSize: "0.78rem" };
const links = { display: "flex", flexWrap: "wrap", gap: 10, marginTop: 26 };
const marquee = {
  position: "relative",
  borderTop: "1px solid var(--hairline)",
  padding: "2.5vh 0 3.5vh",
  marginTop: "6vh",
};
const track = { display: "flex", width: "max-content" };
const bigName = {
  whiteSpace: "pre",
  fontSize: "clamp(5rem, 15.5vw, 13.5rem)",
  lineHeight: 1.0,
  letterSpacing: "-0.025em",
};
const badge = {
  position: "absolute",
  right: "clamp(24px, 7vw, 110px)",
  top: "-72px",
  width: 142,
  height: 142,
  borderRadius: "50%",
  background: "var(--fg)",
  display: "var(--badge-display, block)",
};
const badgeRing = { width: "100%", height: "100%" };
const badgeArrow = {
  position: "absolute",
  inset: 0,
  display: "grid",
  placeItems: "center",
  fontSize: "1.45rem",
  color: "var(--bg)",
};
