const DEFAULT_THEME = {
  accent: "#2563eb",
  accentSoft: "#eff6ff",
  text: "#1a1a2e",
  textMuted: "#4a4a68",
  textLight: "#6b6b8a",
  date: "#6b6b8a",
  paper: "#ffffff",
  pageBg: "#f1f5f9",
  sidebarBg: "#0f172a",
  headerBg: "#1e3a5f"
};

const LAYOUT_THEME_MAP = {
  classic: {
    "--accent": "accent",
    "--accent-soft": "accentSoft",
    "--ink": "text",
    "--ink-muted": "textMuted",
    "--ink-light": "textLight",
    "--date": "date",
    "--paper": "paper",
    "--bg": "pageBg",
    "--border": "accentSoft"
  },
  sidebar: {
    "--sidebar-bg": "sidebarBg",
    "--sidebar-text": "paper",
    "--sidebar-muted": "textLight",
    "--accent": "accent",
    "--ink": "text",
    "--ink-muted": "textMuted",
    "--date": "date",
    "--paper": "paper",
    "--bg": "pageBg"
  },
  minimal: {
    "--ink": "text",
    "--ink-muted": "textMuted",
    "--ink-light": "textLight",
    "--date": "date",
    "--paper": "paper",
    "--bg": "pageBg",
    "--border": "accentSoft"
  },
  executive: {
    "--band": "headerBg",
    "--band-text": "paper",
    "--accent": "headerBg",
    "--ink": "text",
    "--ink-muted": "textMuted",
    "--date": "date",
    "--paper": "paper",
    "--bg": "pageBg"
  },
  creative: {
    "--accent": "accent",
    "--accent-light": "accentSoft",
    "--ink": "text",
    "--ink-muted": "textMuted",
    "--date": "date",
    "--paper": "paper",
    "--bg": "pageBg"
  }
};

const LAYOUT_THEMES_KEY = "resume-layout-themes";
const THEME_LIBRARY_KEY = "resume-theme-library";
const ALL_LAYOUTS = ["classic", "sidebar", "minimal", "executive", "creative"];

function getThemeDefaults() {
  return structuredClone(DEFAULT_THEME);
}

function mergeTheme(theme) {
  const source = theme || {};
  const merged = { ...getThemeDefaults(), ...source };
  if (!source.date) {
    merged.date = source.textLight || merged.date;
  }
  return merged;
}

function getLayoutThemesStore() {
  try {
    return JSON.parse(localStorage.getItem(LAYOUT_THEMES_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveLayoutTheme(layout, theme) {
  const store = getLayoutThemesStore();
  store[layout] = mergeTheme(theme);
  localStorage.setItem(LAYOUT_THEMES_KEY, JSON.stringify(store));
}

function getLayoutTheme(layout) {
  const store = getLayoutThemesStore();
  return store[layout] ? mergeTheme(store[layout]) : null;
}

function getAllLayoutThemes() {
  const store = getLayoutThemesStore();
  const result = {};
  ALL_LAYOUTS.forEach((layout) => {
    if (store[layout]) result[layout] = mergeTheme(store[layout]);
  });
  return result;
}

function loadThemeForLayout(layout) {
  const layoutTheme = getLayoutTheme(layout);
  if (!layoutTheme) return null;
  const data = getResumeData();
  data.theme = layoutTheme;
  setResumeData(data);
  return layoutTheme;
}

function applyTheme(theme, layout) {
  const merged = mergeTheme(theme);
  const data = getResumeData();
  data.theme = merged;
  setResumeData(data);
  if (layout) saveLayoutTheme(layout, merged);
  return merged;
}

function applyThemeToAllLayouts(theme) {
  const merged = mergeTheme(theme);
  const store = {};
  ALL_LAYOUTS.forEach((layout) => {
    store[layout] = merged;
  });
  localStorage.setItem(LAYOUT_THEMES_KEY, JSON.stringify(store));
  const data = getResumeData();
  data.theme = merged;
  setResumeData(data);
  return merged;
}

function copyThemeFromLayout(sourceLayout, targetLayout) {
  const sourceTheme = getLayoutTheme(sourceLayout);
  if (!sourceTheme) return false;
  applyTheme(sourceTheme, targetLayout);
  return true;
}

function getThemeLibrary() {
  try {
    return JSON.parse(localStorage.getItem(THEME_LIBRARY_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveThemeLibrary(items) {
  localStorage.setItem(THEME_LIBRARY_KEY, JSON.stringify(items));
}

function saveCurrentThemeToLibrary(name, sourceLayout) {
  const theme = mergeTheme(getResumeData()?.theme);
  const library = getThemeLibrary();
  library.unshift({
    id: `theme-${Date.now()}`,
    name: name.trim() || "Tema personalizado",
    sourceLayout,
    theme
  });
  saveThemeLibrary(library.slice(0, 20));
  return library[0];
}

function applyLibraryTheme(id, layout) {
  const item = getThemeLibrary().find((entry) => entry.id === id);
  if (!item) return false;
  applyTheme(item.theme, layout);
  return true;
}

function deleteLibraryTheme(id) {
  const library = getThemeLibrary().filter((entry) => entry.id !== id);
  saveThemeLibrary(library);
}

function applyResumeTheme(container, layout) {
  if (!container) return;
  const theme = mergeTheme(getResumeData()?.theme);
  const map = LAYOUT_THEME_MAP[layout] || LAYOUT_THEME_MAP.classic;

  Object.entries(map).forEach(([cssVar, themeKey]) => {
    container.style.setProperty(cssVar, theme[themeKey]);
  });

  document.body.style.backgroundColor = theme.pageBg;
}

function applyPreviewBackground(preview) {
  if (!preview) return;
  const theme = mergeTheme(getResumeData()?.theme);
  preview.style.backgroundColor = theme.pageBg;
  preview.style.setProperty("--toolbar-bg", theme.pageBg);
}

function persistCurrentTheme(layout) {
  saveLayoutTheme(layout, getResumeData()?.theme);
}
