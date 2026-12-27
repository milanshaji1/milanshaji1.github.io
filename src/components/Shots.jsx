/* One to a row, at their own proportions. A picture opens at full size when it
   is clicked, and phones load a smaller copy. A video waits to be played.
   The README says how to add or replace one. */
export default function Shots({ shots }) {
  return shots.map((shot) => (
    <figure key={shot.name} className="shot-row">
      {shot.video ? <Clip {...shot} /> : <Picture {...shot} />}
      <figcaption className="mono" style={cap}>{shot.caption}</figcaption>
    </figure>
  ));
}

function Picture({ name, width, height, alt, caption }) {
  return (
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
        style={media}
      />
    </a>
  );
}

function Clip({ name, width, height, alt }) {
  return (
    <video
      controls
      loop
      playsInline
      preload="none"
      poster={`./media/${name}.webp`}
      width={width}
      height={height}
      aria-label={alt}
      style={{ ...frame, ...media }}
    >
      <source src={`./media/${name}.mp4`} type="video/mp4" />
    </video>
  );
}

const frame = { display: "block", overflow: "hidden", border: "1px solid var(--hairline)" };
const media = { display: "block", width: "100%", height: "auto" };
const cap = { lineHeight: 1.6 };
