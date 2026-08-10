const PDF_WIDTH_PX = 794;
const PDF_PAGE_HEIGHT_PX = Math.round(PDF_WIDTH_PX * (297 / 210));

function copyInlineStyles(source, target) {
  [...source.style].forEach((prop) => {
    target.style.setProperty(
      prop,
      source.style.getPropertyValue(prop),
      source.style.getPropertyPriority(prop)
    );
  });
}

function getExportHeight(contentHeight, isSidebar) {
  if (isSidebar && contentHeight < PDF_PAGE_HEIGHT_PX) {
    return PDF_PAGE_HEIGHT_PX;
  }
  return contentHeight;
}

function measureContentHeight(clone) {
  return Math.max(
    clone.scrollHeight,
    clone.offsetHeight,
    clone.querySelector(".main-content")?.scrollHeight || 0,
    clone.querySelector(".sidebar")?.scrollHeight || 0
  );
}

function getSidebarColors(clone) {
  const sidebarBg =
    clone.style.getPropertyValue("--sidebar-bg").trim() ||
    getComputedStyle(clone).getPropertyValue("--sidebar-bg").trim() ||
    "#0f172a";
  const paper =
    clone.style.getPropertyValue("--paper").trim() ||
    getComputedStyle(clone).getPropertyValue("--paper").trim() ||
    "#ffffff";
  return { sidebarBg, paper };
}

function prepareSidebarForExport(clone, exportHeight) {
  const { sidebarBg, paper } = getSidebarColors(clone);

  clone.style.display = "grid";
  clone.style.gridTemplateColumns = "30% 1fr";
  clone.style.alignItems = "stretch";
  clone.style.position = "relative";
  clone.style.overflow = "hidden";
  clone.style.height = exportHeight + "px";
  clone.style.minHeight = exportHeight + "px";
  clone.style.background = `linear-gradient(to right, ${sidebarBg} 30%, ${paper} 30%)`;

  const backdrop = clone.querySelector(".sidebar-backdrop");
  const sidebar = clone.querySelector(".sidebar");
  const mainContent = clone.querySelector(".main-content");

  if (backdrop) {
    backdrop.style.display = "block";
    backdrop.style.position = "absolute";
    backdrop.style.top = "0";
    backdrop.style.left = "0";
    backdrop.style.width = "30%";
    backdrop.style.height = exportHeight + "px";
    backdrop.style.background = sidebarBg;
    backdrop.style.zIndex = "0";
  }

  if (sidebar) {
    sidebar.style.position = "relative";
    sidebar.style.zIndex = "1";
    sidebar.style.background = "transparent";
    sidebar.style.minHeight = exportHeight + "px";
    sidebar.style.alignSelf = "stretch";
  }

  if (mainContent) {
    mainContent.style.position = "relative";
    mainContent.style.zIndex = "1";
    mainContent.style.background = paper;
    mainContent.style.minHeight = exportHeight + "px";
    mainContent.style.alignSelf = "stretch";
  }
}

function stripPreviewHints(clone) {
  clone.querySelectorAll(".field-placeholder, .section-empty").forEach((el) => el.remove());
}

function createExportClone(resume) {
  const wrapper = document.createElement("div");
  wrapper.id = "pdf-export-wrapper";
  wrapper.setAttribute("aria-hidden", "true");

  const clone = resume.cloneNode(true);
  clone.removeAttribute("id");
  clone.classList.add("pdf-exporting");
  copyInlineStyles(resume, clone);

  wrapper.style.cssText =
    "position:fixed;left:0;top:0;width:" +
    PDF_WIDTH_PX +
    "px;margin:0;padding:0;background:#fff;z-index:-1;opacity:0;pointer-events:none;overflow:visible;";
  clone.style.width = PDF_WIDTH_PX + "px";
  clone.style.maxWidth = "none";
  clone.style.minWidth = "0";
  clone.style.margin = "0";
  clone.style.boxShadow = "none";
  clone.style.borderRadius = "0";
  clone.style.transform = "none";
  clone.style.position = "relative";
  clone.style.left = "0";
  clone.style.top = "0";

  wrapper.appendChild(clone);
  stripPreviewHints(clone);
  document.body.appendChild(wrapper);

  return { wrapper, clone };
}

function waitForRender() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  });
}

async function exportPdf() {
  const resume = document.getElementById("resume");
  const button = document.getElementById("pdf-export");

  if (!resume) return;

  if (typeof html2pdf === "undefined") {
    window.print();
    return;
  }

  const originalLabel = button?.textContent;
  if (button) {
    button.disabled = true;
    button.textContent = "Gerando PDF...";
  }

  const data = getResumeData();
  const filename = `${data?.name?.first || "curriculo"}-${data?.name?.last || "cv"}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const isSidebar = document.body.dataset.layout === "sidebar";
  const { wrapper, clone } = createExportClone(resume);

  try {
    await waitForRender();

    const contentHeight = measureContentHeight(clone);
    const exportHeight = getExportHeight(contentHeight, isSidebar);

    if (isSidebar) {
      prepareSidebarForExport(clone, exportHeight);
    }

    await waitForRender();

    await html2pdf()
      .set({
        margin: 0,
        filename: `${filename || "curriculo"}.pdf`,
        image: { type: "jpeg", quality: 0.98 },
        html2canvas: {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: "#ffffff",
          scrollX: 0,
          scrollY: 0,
          x: 0,
          y: 0,
          width: PDF_WIDTH_PX,
          height: exportHeight,
          windowWidth: PDF_WIDTH_PX,
          windowHeight: exportHeight
        },
        jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
        pagebreak: { mode: ["avoid-all"] }
      })
      .from(clone)
      .save();
  } finally {
    wrapper.remove();
    if (button) {
      button.disabled = false;
      button.textContent = originalLabel;
    }
  }
}
