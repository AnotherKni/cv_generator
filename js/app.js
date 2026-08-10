document.addEventListener("DOMContentLoaded", async () => {
  await initResumeData();

  const container = document.getElementById("resume");
  const layout = document.body.dataset.layout || "classic";

  if (getLayoutTheme(layout)) {
    loadThemeForLayout(layout);
  } else {
    persistCurrentTheme(layout);
  }

  function refresh() {
    renderResume(container, layout);
    applyResumeTheme(container, layout);
    applyPreviewBackground(document.getElementById("workspace-preview"));
    const fullName = getResumeData().name.full;
    if (fullName) document.title = `${fullName} — Currículo`;
  }

  Editor.init({ onSave: refresh, layout });
  refresh();
});
