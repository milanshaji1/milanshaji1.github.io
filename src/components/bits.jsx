import { useRef } from "react";

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Magnetic: leans toward the cursor. The easing is in global.css. */
export function Magnetic({ children, strength = 0.3 }) {
  const box = useRef(null);
  const lean = (x, y) => {
    box.current.style.transform = `translate(${x}px, ${y}px)`;
  };
  return (
    <div
      ref={box}
      className="magnetic"
      onPointerMove={({ clientX, clientY }) => {
        if (still()) return;
        const { left, top, width, height } = box.current.getBoundingClientRect();
        lean((clientX - left - width / 2) * strength, (clientY - top - height / 2) * strength);
      }}
      onPointerLeave={() => lean(0, 0)}
    >
      {children}
    </div>
  );
}

/* RollingLink: Snellenberg's letter-roll hover. The second copy of the label
   is drawn by CSS, so the text appears once in the page. */
export function RollingLink({ children, className = "", ...link }) {
  return (
    <a {...link} className={`roll ${className}`.trim()}>
      <span data-label={children}>{children}</span>
    </a>
  );
}
