import { useEffect, useRef } from "react";
import { start } from "./launcher.js";
import icon from "./assets/icon.png";

// The web and standalone launchers share the same game and save keys.
export default function App() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) start(ref.current);
  }, []);
  return (
    <>
      <link rel="icon" href={icon} type="image/png" />
      <main ref={ref} className="relative h-full w-full overflow-hidden" aria-label="Asteria International School" />
    </>
  );
}
