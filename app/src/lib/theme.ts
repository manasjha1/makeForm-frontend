export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "makeform-theme";

export const themeInitializationScript = `
  try {
    const theme = localStorage.getItem("${THEME_STORAGE_KEY}") === "dark" ? "dark" : "light";
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.documentElement.style.colorScheme = theme;
  } catch (error) {
    console.warn("Unable to restore the saved theme preference.", error);
  }
`;

export function getCurrentTheme(): ThemeMode {
  return document.documentElement.classList.contains("dark") ? "dark" : "light";
}

export function setCurrentTheme(theme: ThemeMode): void {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.style.colorScheme = theme;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch (error) {
    console.warn("Unable to save the theme preference.", error);
  }
}
