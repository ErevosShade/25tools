"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";

function setTheme(dark: boolean) {
  document.documentElement.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#161513" : "#f7f5f0");
}

export function ThemeToggle() {
  useEffect(() => {
    function syncTheme(event: StorageEvent) {
      if (event.key === "theme" || event.key === null) setTheme(event.newValue !== "light");
    }
    window.addEventListener("storage", syncTheme);
    return () => window.removeEventListener("storage", syncTheme);
  }, []);

  function toggle() {
    const dark = !document.documentElement.classList.contains("dark");
    setTheme(dark);
    try {
      localStorage.setItem("theme", dark ? "dark" : "light");
    } catch {
      // The current page can still switch themes with storage disabled.
    }
  }

  return (
    <button type="button" onClick={toggle} className="workspace-icon-button">
      <span className="hidden dark:flex">
        <Sun size={17} aria-hidden="true" /><span className="sr-only">Switch to light mode</span>
      </span>
      <span className="flex dark:hidden">
        <Moon size={17} aria-hidden="true" /><span className="sr-only">Switch to dark mode</span>
      </span>
    </button>
  );
}
