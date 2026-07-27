import { useEffect } from "react";
import { useLocalStorage } from "./useLocalStorage.js";

const STORAGE_KEY = "study-assistant:dark-mode";

export function useDarkMode() {
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const [isDark, setIsDark] = useLocalStorage(STORAGE_KEY, prefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", isDark);
  }, [isDark]);

  const toggle = () => setIsDark((prev) => !prev);

  return [isDark, toggle];
}
