import { useEffect } from "react";
import { works } from "../content.js";
import Shots from "./Shots.jsx";

/* An address such as milanshaji.com/#dispatch opens that project. */
function useProjectAddress() {
  useEffect(() => {
    const openProject = () => {
      const project = document.getElementById(location.hash.slice(1));
      const row = project?.querySelector("details");
      if (!row) return;
      row.open = true;
      project.scrollIntoView();
    };
    openProject();
    addEventListener("hashchange", openProject);
    return () => removeEventListener("hashchange", openProject);
  }, []);
}

/* Chrome prints closed projects with the help of the print styles. Safari and
   Firefox leave them out, so they are opened for printing and closed again. */
function useOpenForPrinting() {
  useEffect(() => {
    const closed = [];
    const openAll = () => {
      closed.push(...document.querySelectorAll("#work details:not([open])"));
      for (const row of closed) row.open = true;
    };
    const putBack = () => {
      for (const row of closed.splice(0)) row.open = false;
    };
    addEventListener("beforeprint", openAll);
    addEventListener("afterprint", putBack);
    return () => {
      removeEventListener("beforeprint", openAll);
      removeEventListener("afterprint", putBack);
    };
  }, []);
}

/* Yamada's thin-title project list, Snellenberg's row interaction: hover
   indents the title, click expands the row in place. The browser does the
   opening and closing, so it works before the script loads. The first project
   starts open. */
export default function Work() {
  useProjectAddress();
  useOpenForPrinting();

  return (
    <section id="work" className="invert" style={wrap}>
      <div className="shell">
        <h2 className="mono section-label">recent work</h2>
        {works.map((w, i) => (
          <article key={w.id} id={w.id} style={row}>
            <details open={i === 0}>
              <summary className="work-rowhead">
                <h3 style={{ minWidth: 0 }}>
                  <span className="work-title" style={rowTitle}>{w.title}</span>
                  <span className="mono" style={rowCaption}>{w.caption}</span>
                  <span className="mono" style={rowResult}>{w.result}</span>
                </h3>
                <span className="work-plus" style={rowPlus} aria-hidden="true" />
              </summary>
              <div className="work-detail">
                <div style={detailCopy}>
                  {w.body.map((p) => (
                    <p key={p} style={para}>{p}</p>
                  ))}
                  <p className="mono" style={{ marginTop: 14 }}>{w.stack}</p>
                  <p style={linkRow}>
                    {w.links.map(([label, href]) => (
                      <a key={href} href={href} rel="noopener" style={link}>{label} →</a>
                    ))}
                  </p>
                </div>
                {w.metrics.length > 0 && (
                  <ul style={metricList}>
                    {w.metrics.map(({ value, label }) => (
                      <li key={label} style={metricItem}>
                        <span style={metricValue}>{value}</span>
                        <span className="mono" style={{ letterSpacing: "0.04em" }}>{label}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
              <Shots shots={w.shots} />
            </details>
          </article>
        ))}
      </div>
    </section>
  );
}

const wrap = { padding: "10vh 0 14vh" };
const row = { borderTop: "1px solid var(--hairline)" };
const rowTitle = {
  fontWeight: 300,
  fontSize: "clamp(2.5rem, 6.5vw, 5.2rem)",
  lineHeight: 1.02,
  letterSpacing: "-0.02em",
  display: "inline-block",
};
const rowCaption = { display: "block", marginTop: 10 };
const rowResult = { display: "block", marginTop: 4, color: "var(--fg)" };
const rowPlus = { fontWeight: 300, fontSize: "1.6rem", color: "var(--dim)" };
const detailCopy = { maxWidth: "62ch" };
const para = { color: "var(--dim)", fontSize: "0.96rem", marginBottom: 12 };
const linkRow = { display: "flex", flexWrap: "wrap", gap: "12px 28px", marginTop: 16 };
const link = {
  fontSize: "0.9rem",
  borderBottom: "1px solid var(--dim)",
  paddingBottom: 2,
};
const metricList = { listStyle: "none", display: "grid", gap: 18, alignContent: "start" };
const metricItem = { display: "grid", gap: 2, borderLeft: "1px solid var(--hairline)", paddingLeft: 18 };
const metricValue = { fontSize: "1.7rem", lineHeight: 1.15 };
