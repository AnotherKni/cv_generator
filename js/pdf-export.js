function buildPdfFilename() {
  const data = getResumeData();
  return `${data?.name?.first || "curriculo"}-${data?.name?.last || "cv"}`
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "curriculo";
}

function getStylesheetHtml() {
  return [...document.querySelectorAll('link[rel="stylesheet"], style')]
    .map((node) => node.outerHTML)
    .join("\n");
}

function copyInlineStyles(source, target) {
  [...source.style].forEach((prop) => {
    target.style.setProperty(
      prop,
      source.style.getPropertyValue(prop),
      source.style.getPropertyPriority(prop)
    );
  });
}

function preparePrintClone(resume) {
  const clone = resume.cloneNode(true);
  clone.id = "resume";
  copyInlineStyles(resume, clone);
  clone.querySelectorAll(".field-placeholder, .section-empty").forEach((el) => el.remove());
  return clone;
}

function waitForStyles(doc) {
  const links = [...doc.querySelectorAll('link[rel="stylesheet"]')];
  return Promise.all(
    links.map(
      (link) =>
        new Promise((resolve) => {
          if (link.sheet) {
            resolve();
            return;
          }
          link.addEventListener("load", resolve, { once: true });
          link.addEventListener("error", resolve, { once: true });
        })
    )
  );
}

async function exportPdf() {
  const resume = document.getElementById("resume");
  if (!resume) return;

  const filename = buildPdfFilename();
  const layout = document.body.dataset.layout || "";
  const clone = preparePrintClone(resume);
  const styles = getStylesheetHtml();

  const iframe = document.createElement("iframe");
  iframe.setAttribute("aria-hidden", "true");
  iframe.style.cssText =
    "position:fixed;left:0;top:0;width:210mm;height:297mm;border:0;opacity:0;pointer-events:none;z-index:-1;";
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument;
  doc.open();
  doc.write(`<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <base href="${document.baseURI}">
  <title>${filename}</title>
  ${styles}
  <style>
    @page { size: A4 portrait; margin: 0; }
    html, body {
      margin: 0 !important;
      padding: 0 !important;
      background: #fff !important;
      width: 210mm;
      min-height: 297mm;
    }
    body {
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    .toolbar,
    .editor-panel {
      display: none !important;
    }
    .resume {
      margin: 0 !important;
      box-shadow: none !important;
      border-radius: 0 !important;
      width: 210mm !important;
      max-width: 210mm !important;
      min-width: 210mm !important;
      min-height: 297mm !important;
    }
  </style>
</head>
<body data-layout="${layout}"></body>
</html>`);
  doc.close();

  doc.body.appendChild(clone);

  const cleanup = () => {
    iframe.remove();
  };

  try {
    await waitForStyles(doc);
    if (doc.fonts?.ready) {
      await doc.fonts.ready;
    }
  } catch (_) {}

  iframe.contentWindow.focus();
  iframe.contentWindow.addEventListener("afterprint", cleanup, { once: true });
  setTimeout(cleanup, 60000);
  iframe.contentWindow.print();
}
