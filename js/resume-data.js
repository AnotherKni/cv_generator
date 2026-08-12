const STORAGE_KEY = "resume-data";
let resumeData = null;

const DEFAULT_RESUME_DATA = {
  name: { first: "Silvio", last: "Dalmolin", full: "Silvio Gustavo Tobias Dalmolin" },
  role: "Desenvolvedor Front-end",
  contact: {
    phone: "(41) 9916-57182",
    email: "silviogtd1.dalmolin@gmail.com",
    address: "Rua Corvina, Curitiba",
    github: "https://github.com/AnotherKni",
    portfolio: "https://another-portifolio.vercel.app",
    linkedin: "https://www.linkedin.com/in/silvio-dalmolin"
  },
  profile:
    "Desenvolvedor front-end cursando Sistemas de Informação, com 4 anos de experiência no desenvolvimento de soluções web e mobile. Possuo uma base teórica sólida somada à prática em projetos para os setores financeiro e de vendas online. Busco integrar uma equipe dinâmica, onde eu possa continuar aprendendo, contribuir com entregas de alto valor e evoluir junto aos desafios do negócio.",
  experience: [
    {
      title: "Desenvolvedor Front End Junior II",
      company: "Santos Vahlis Group",
      period: "2025 — 2025",
      description:
        "Desenvolvimento de aplicações financeiras e web banking, atuando na interface visual, utilizando React."
    },
    {
      title: "Desenvolvedor Front End Junior",
      company: "Triacom Tecnologia",
      period: "2021 — 2025",
      description:
        "Desenvolvimento e manutenção de aplicações financeiras (dashboards, maquininhas de cartão e contas virtuais), utilizando Flutter e React."
    }
  ],
  education: [
    {
      title: "Bacharelado em Sistemas de Informação",
      institution: "Universidade Estácio",
      period: "2021 — 2026",
      detail: "8º período"
    },
    {
      title: "Ensino Médio",
      institution: "Colégio Sesi — Boqueirão, Curitiba",
      period: "2017 — 2020",
      detail: ""
    }
  ],
  skills: [
    { label: "Linguagens de Programação", value: "Dart, JavaScript, TypeScript, PHP, C#, C++" },
    { label: "Frameworks", value: "Flutter, React, Next.js, Laravel" },
    { label: "Banco de Dados", value: "MySQL, MongoDB, PostgreSQL" },
    { label: "Metodologias", value: "OOP, Scrum, Kanban, DDD" },
    { label: "Outros", value: "Android, GitHub, GitLab, Bitbucket" },
    { label: "Idiomas", value: "Português e Inglês" }
  ],
  theme: {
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
  }
};

function buildPhoneHref(phone) {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits ? `tel:+${digits.startsWith("55") ? digits : "55" + digits}` : "";
}

function normalizeUrl(url) {
  const text = String(url || "").trim();
  if (!text) return "";
  if (/^https?:\/\//i.test(text)) return text;
  return `https://${text}`;
}

function linkDisplay(url) {
  return String(url || "")
    .trim()
    .replace(/^https?:\/\//i, "")
    .replace(/\/$/, "");
}

function normalizeData(data) {
  const normalized = structuredClone(data);
  const contactDefaults = DEFAULT_RESUME_DATA.contact;
  const incomingContact = normalized.contact || {};
  normalized.contact = {
    phone: incomingContact.phone ?? "",
    email: incomingContact.email ?? "",
    address: incomingContact.address ?? "",
    github:
      incomingContact.github !== undefined
        ? incomingContact.github
        : contactDefaults.github,
    portfolio:
      incomingContact.portfolio !== undefined
        ? incomingContact.portfolio
        : contactDefaults.portfolio,
    linkedin:
      incomingContact.linkedin !== undefined
        ? incomingContact.linkedin
        : contactDefaults.linkedin
  };
  normalized.contact.phoneHref = buildPhoneHref(normalized.contact.phone);
  normalized.contact.github = normalizeUrl(normalized.contact.github);
  normalized.contact.portfolio = normalizeUrl(normalized.contact.portfolio);
  normalized.contact.linkedin = normalizeUrl(normalized.contact.linkedin);
  normalized.theme = {
    accent: "#2563eb",
    accentSoft: "#eff6ff",
    text: "#1a1a2e",
    textMuted: "#4a4a68",
    textLight: "#6b6b8a",
    date: "#6b6b8a",
    paper: "#ffffff",
    pageBg: "#f1f5f9",
    sidebarBg: "#0f172a",
    headerBg: "#1e3a5f",
    ...(normalized.theme || {})
  };
  if (!normalized.theme.date) {
    normalized.theme.date = normalized.theme.textLight || "#6b6b8a";
  }
  return normalized;
}

function getDataPath() {
  const segments = window.location.pathname.split("/").filter(Boolean);
  const inVariants = segments.includes("variants");
  return inVariants ? "../data/resume.json" : "data/resume.json";
}

async function initResumeData() {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      resumeData = normalizeData(JSON.parse(stored));
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
      return resumeData;
    } catch {
      localStorage.removeItem(STORAGE_KEY);
    }
  }

  try {
    const response = await fetch(getDataPath());
    if (response.ok) {
      resumeData = normalizeData(await response.json());
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
      return resumeData;
    }
  } catch {}

  resumeData = normalizeData(DEFAULT_RESUME_DATA);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
  return resumeData;
}

function getResumeData() {
  return resumeData;
}

function setResumeData(data) {
  resumeData = normalizeData(data);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
  return resumeData;
}

function exportResumeJson() {
  const exportData = structuredClone(resumeData);
  if (exportData.contact) delete exportData.contact.phoneHref;
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "resume.json";
  link.click();
  URL.revokeObjectURL(url);
}

function importResumeJson(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result);
        setResumeData(parsed);
        resolve(resumeData);
      } catch {
        reject(new Error("Arquivo JSON inválido"));
      }
    };
    reader.onerror = () => reject(new Error("Erro ao ler o arquivo"));
    reader.readAsText(file);
  });
}

function resetResumeData() {
  localStorage.removeItem(STORAGE_KEY);
  return fetch(getDataPath())
    .then((response) => (response.ok ? response.json() : DEFAULT_RESUME_DATA))
    .catch(() => DEFAULT_RESUME_DATA)
    .then((data) => {
      resumeData = normalizeData(data);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
      return resumeData;
    });
}

function clearResumeData() {
  resumeData = normalizeData({
    name: { first: "", last: "", full: "" },
    role: "",
    contact: { phone: "", email: "", address: "", github: "", portfolio: "", linkedin: "" },
    profile: "",
    experience: [],
    education: [],
    skills: [],
    theme: DEFAULT_RESUME_DATA.theme
  });
  localStorage.setItem(STORAGE_KEY, JSON.stringify(resumeData));
  return resumeData;
}
