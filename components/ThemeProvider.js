"use client";

import { createContext, useContext, useSyncExternalStore } from "react";

const ThemeContext = createContext({
  theme: "dark",
  toggleTheme: () => {},
  mounted: false,
});

// The inline script in app/layout.js puts "dark" or "light" on <html> before
// React loads. We read the theme from that class, so there is one source of truth.
function subscribeToThemeClass(callback) {
  const observer = new MutationObserver(callback);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
  return () => observer.disconnect();
}
const getThemeSnapshot = () =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";
const getServerThemeSnapshot = () => "dark";

const noopSubscribe = () => () => {};

function applyTheme(theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.classList.toggle("light", theme !== "dark");
}

export function ThemeProvider({ children }) {
  const theme = useSyncExternalStore(subscribeToThemeClass, getThemeSnapshot, getServerThemeSnapshot);
  // false during SSR/hydration, true once running in the browser
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  const toggleTheme = () => {
    const nextTheme = theme === "dark" ? "light" : "dark";
    applyTheme(nextTheme);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch {}
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, mounted }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
