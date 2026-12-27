import { useEffect, useState } from "react";

/* Theme and typeface, remembered between visits. A short script in index.html
   applies the saved choice before the first paint, so read it from there. */
function usePreference(name, fallback) {
  const [value, setValue] = useState(fallback);
  useEffect(() => {
    setValue(document.documentElement.dataset[name] ?? fallback);
  }, [name, fallback]);

  const choose = (next) => {
    setValue(next);
    document.documentElement.dataset[name] = next;
    try {
      localStorage.setItem("ms-" + name, next);
    } catch {
      /* storage is blocked: the choice still holds for this visit */
    }
  };
  return [value, choose];
}

export function usePreferences() {
  const [theme, setTheme] = usePreference("theme", "dark");
  const [font, setFont] = usePreference("font", "sans");
  return [
    ["monospaced", font === "mono", () => setFont(font === "mono" ? "sans" : "mono")],
    ["dark", theme === "dark", () => setTheme("dark")],
    ["light", theme === "light", () => setTheme("light")],
  ];
}

/* Drawn twice: rotated at the side on wide screens (Yamada's switches),
   and in the footer on phones. CSS shows one or the other. */
export default function Toggles({ preferences, className }) {
  return (
    <div className={`toggles ${className}`} role="group" aria-label="Appearance">
      {preferences.map(([label, pressed, choose]) => (
        <button key={label} aria-pressed={pressed} onClick={choose}>
          <span className="box" aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
