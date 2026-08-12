const LAYOUT_LABELS = {
  classic: "Clássico",
  sidebar: "Sidebar",
  minimal: "Minimalista",
  executive: "Executivo",
  creative: "Criativo"
};

const THEME_PRESETS = [
  {
    id: "blue-corporate",
    name: "Azul Corporativo",
    layouts: ["classic", "executive"],
    theme: {
      accent: "#2563eb",
      accentSoft: "#eff6ff",
      text: "#1a1a2e",
      textMuted: "#4a4a68",
      textLight: "#6b6b8a",
      date: "#1e3a5f",
      paper: "#ffffff",
      pageBg: "#f1f5f9",
      sidebarBg: "#0f172a",
      headerBg: "#1e3a5f"
    }
  },
  {
    id: "navy-finance",
    name: "Navy Financeiro",
    layouts: ["classic", "executive", "sidebar"],
    theme: {
      accent: "#1d4ed8",
      accentSoft: "#dbeafe",
      text: "#0f172a",
      textMuted: "#475569",
      textLight: "#64748b",
      date: "#0c1929",
      paper: "#ffffff",
      pageBg: "#e2e8f0",
      sidebarBg: "#0c1929",
      headerBg: "#0c1929"
    }
  },
  {
    id: "teal-modern",
    name: "Teal Moderno",
    layouts: ["classic", "creative", "sidebar"],
    theme: {
      accent: "#0d9488",
      accentSoft: "#ccfbf1",
      text: "#134e4a",
      textMuted: "#475569",
      textLight: "#64748b",
      date: "#64748b",
      paper: "#ffffff",
      pageBg: "#f0fdfa",
      sidebarBg: "#115e59",
      headerBg: "#115e59"
    }
  },
  {
    id: "purple-tech",
    name: "Roxo Tech",
    layouts: ["creative", "sidebar", "classic"],
    theme: {
      accent: "#7c3aed",
      accentSoft: "#ede9fe",
      text: "#1e1b4b",
      textMuted: "#52525b",
      textLight: "#71717a",
      date: "#71717a",
      paper: "#ffffff",
      pageBg: "#faf5ff",
      sidebarBg: "#4c1d95",
      headerBg: "#4c1d95"
    }
  },
  {
    id: "green-professional",
    name: "Verde Profissional",
    layouts: ["classic", "executive", "minimal"],
    theme: {
      accent: "#059669",
      accentSoft: "#d1fae5",
      text: "#064e3b",
      textMuted: "#475569",
      textLight: "#64748b",
      date: "#065f46",
      paper: "#ffffff",
      pageBg: "#ecfdf5",
      sidebarBg: "#065f46",
      headerBg: "#065f46"
    }
  },
  {
    id: "dark-sidebar",
    name: "Escuro Elegante",
    layouts: ["sidebar", "creative"],
    theme: {
      accent: "#38bdf8",
      accentSoft: "#0f172a",
      text: "#0f172a",
      textMuted: "#475569",
      textLight: "#94a3b8",
      date: "#94a3b8",
      paper: "#ffffff",
      pageBg: "#f8fafc",
      sidebarBg: "#020617",
      headerBg: "#020617"
    }
  },
  {
    id: "slate-minimal",
    name: "Slate Minimal",
    layouts: ["minimal", "classic", "executive"],
    theme: {
      accent: "#334155",
      accentSoft: "#f1f5f9",
      text: "#111827",
      textMuted: "#4b5563",
      textLight: "#9ca3af",
      date: "#1f2937",
      paper: "#ffffff",
      pageBg: "#fafafa",
      sidebarBg: "#1f2937",
      headerBg: "#1f2937"
    }
  },
  {
    id: "monochrome",
    name: "Monocromático",
    layouts: ["minimal"],
    theme: {
      accent: "#111111",
      accentSoft: "#f5f5f5",
      text: "#111111",
      textMuted: "#444444",
      textLight: "#777777",
      date: "#777777",
      paper: "#ffffff",
      pageBg: "#fafafa",
      sidebarBg: "#111111",
      headerBg: "#111111"
    }
  },
  {
    id: "burgundy-executive",
    name: "Bordô Executivo",
    layouts: ["executive", "classic"],
    theme: {
      accent: "#881337",
      accentSoft: "#ffe4e6",
      text: "#1f2937",
      textMuted: "#57534e",
      textLight: "#78716c",
      date: "#4c0519",
      paper: "#ffffff",
      pageBg: "#fff1f2",
      sidebarBg: "#4c0519",
      headerBg: "#4c0519"
    }
  },
  {
    id: "orange-creative",
    name: "Laranja Criativo",
    layouts: ["creative"],
    theme: {
      accent: "#ea580c",
      accentSoft: "#ffedd5",
      text: "#1c1917",
      textMuted: "#57534e",
      textLight: "#78716c",
      date: "#78716c",
      paper: "#ffffff",
      pageBg: "#fff7ed",
      sidebarBg: "#7c2d12",
      headerBg: "#7c2d12"
    }
  },
  {
    id: "indigo-dev",
    name: "Índigo Dev",
    layouts: ["creative", "sidebar"],
    theme: {
      accent: "#4f46e5",
      accentSoft: "#e0e7ff",
      text: "#1e1b4b",
      textMuted: "#52525b",
      textLight: "#71717a",
      date: "#71717a",
      paper: "#ffffff",
      pageBg: "#eef2ff",
      sidebarBg: "#312e81",
      headerBg: "#312e81"
    }
  },
  {
    id: "warm-neutral",
    name: "Neutro Quente",
    layouts: ["minimal", "classic", "executive"],
    theme: {
      accent: "#92400e",
      accentSoft: "#fef3c7",
      text: "#292524",
      textMuted: "#57534e",
      textLight: "#78716c",
      date: "#44403c",
      paper: "#fffbeb",
      pageBg: "#fafaf9",
      sidebarBg: "#44403c",
      headerBg: "#44403c"
    }
  }
];

function getPresetById(id) {
  return THEME_PRESETS.find((preset) => preset.id === id);
}

function getPresetsForLayout(layout) {
  const recommended = THEME_PRESETS.filter(
    (preset) => preset.layouts.includes(layout) || preset.layouts.includes("all")
  );
  const others = THEME_PRESETS.filter((preset) => !recommended.includes(preset));
  return [...recommended, ...others];
}

function getLayoutLabel(layout) {
  return LAYOUT_LABELS[layout] || layout;
}
