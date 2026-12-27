/* Pictures at their own proportions, one to a row. Phones load a half-size copy;
   a click opens the full one. The README says how to add or replace one. */
export default function Shots({ shots }) {
  return shots.map(({ name, width, height, alt, caption }) => (
    <figure key={name} className="shot-row">
      <a
        href={`./media/${name}.webp`}
        target="_blank"
        rel="noopener"
        style={frame}
        aria-label={`Open full size: ${caption}`}
      >
        <img
          className="shot"
          src={`./media/${name}.webp`}
          srcSet={`./media/${name}-800.webp 800w, ./media/${name}.webp ${width}w`}
          sizes="(max-width: 1100px) 92vw, 940px"
          width={width}
          height={height}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={img}
        />
      </a>
      <figcaption className="mono" style={cap}>{caption}</figcaption>
    </figure>
  ));
}

const frame = { display: "block", overflow: "hidden", border: "1px solid var(--hairline)" };
const img = { display: "block", width: "100%", height: "auto" };
const cap = { lineHeight: 1.6 };
