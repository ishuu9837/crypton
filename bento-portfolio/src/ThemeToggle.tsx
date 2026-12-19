import { useLayoutEffect } from "react";
import { symbiote } from "./vendor/symbiote";

// Button artwork adapted from Fold's Symbiote export. See public/symbiote-notices.txt.
export function ThemeToggle() {
  useLayoutEffect(() => {
    const control = symbiote("#theme", { storageKey: "eswar-theme" });
    const root = document.documentElement;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    const syncColor = () => themeColor?.setAttribute(
      "content", root.dataset.theme === "dark" ? "#0b0b0c" : "#f1ecdf",
    );
    // Symbiote commits data-theme only when the final direction settles.
    const observer = new MutationObserver(syncColor);
    observer.observe(root, { attributeFilter: ["data-theme"] });
    syncColor();
    return () => {
      observer.disconnect();
      control.destroy();
    };
  }, []);

  return (
    <button type="button" aria-label="Dark mode" title="Toggle dark mode" id="theme">
      <svg className="theme-ring" aria-hidden="true" viewBox="0 0 76 76">
        <circle cx="38" cy="38" r="36.5" />
      </svg>
      <svg className="moon" aria-hidden="true" viewBox="0 0 24 24">
        <path d="M20.985 12.486a9 9 0 1 1-9.473-9.472c.405-.022.617.46.402.803a6 6 0 0 0 8.268 8.268c.344-.215.825-.004.803.401" />
      </svg>
      <svg className="sun" aria-hidden="true" viewBox="0 0 24 24">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" /><path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" /><path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" /><path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" /><path d="m19.07 4.93-1.41 1.41" />
      </svg>
    </button>
  );
}
