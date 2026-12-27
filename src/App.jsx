import { useCallback, useEffect, useState } from "react";
import Lenis from "lenis";
import Preloader from "./components/Preloader.jsx";
import { ResumeProvider } from "./components/ResumeViewer.jsx";
import Toggles, { usePreferences } from "./components/Toggles.jsx";
import Hero from "./components/Hero.jsx";
import Statement from "./components/Statement.jsx";
import Work from "./components/Work.jsx";
import Numbers from "./components/Numbers.jsx";
import Info from "./components/Info.jsx";
import FooterContact from "./components/FooterContact.jsx";

export default function App() {
  const preferences = usePreferences();
  /* "counting", then "lifting", then "over". It stays empty in the HTML the
     server sends, and for anyone whose device asks for less motion. */
  const [opening, setOpening] = useState("");
  const lift = useCallback(() => setOpening("lifting"), []);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.documentElement.classList.add("motion-ok");
    setOpening("counting");
    const lenis = new Lenis({ lerp: 0.09, autoRaf: true });
    return () => lenis.destroy();
  }, []);

  return (
    <ResumeProvider>
      {(opening === "counting" || opening === "lifting") && (
        <Preloader lifting={opening === "lifting"} onDone={lift} onGone={() => setOpening("over")} />
      )}
      <div className="frame" aria-hidden="true" />
      <Toggles preferences={preferences} className="toggles-side" />
      <main>
        <Hero opening={opening} />
        <Statement />
        <Work />
        <Numbers />
        <Info />
      </main>
      <FooterContact preferences={preferences} />
    </ResumeProvider>
  );
}
