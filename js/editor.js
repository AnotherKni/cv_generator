const Editor = {
  panel: null,
  form: null,
  onSave: null,
  openSections: new Set(["identity", "colors"]),
  syncTimer: null,
  layout: "classic",

  init(options = {}) {
    this.onSave = options.onSave || null;
    this.layout = options.layout || document.body.dataset.layout || "classic";
    this.setupWorkspace();
    this.inject();
    this.bindEvents();
    this.buildForm(getResumeData());
  },

  setupWorkspace() {
    const resume = document.getElementById("resume");
    if (!resume || document.getElementById("workspace")) return;

    const workspace = document.createElement("div");
    workspace.className = "workspace";
    workspace.id = "workspace";

    const preview = document.createElement("div");
    preview.className = "workspace-preview";
    preview.id = "workspace-preview";

    const toolbar = document.querySelector(".toolbar");

    resume.parentNode.insertBefore(workspace, resume);
    workspace.appendChild(preview);

    if (toolbar) preview.appendChild(toolbar);
    preview.appendChild(resume);

    document.body.classList.add("has-editor");
  },

  inject() {
    const workspace = document.getElementById("workspace");
    workspace.insertAdjacentHTML(
      "beforeend",
      `
      <aside class="editor-panel" id="editor-panel">
        <div class="editor-header">
          <div>
            <h2>Editar currículo</h2>
            <p class="editor-subtitle">Alterações em tempo real</p>
          </div>
        </div>
        <div class="editor-form" id="editor-form"></div>
        <div class="editor-footer">
          <div class="editor-io editor-io-main">
            <label class="editor-btn editor-btn-primary editor-import-label">
              Importar JSON
              <input type="file" id="editor-import" accept=".json,application/json" hidden>
            </label>
            <button type="button" class="editor-btn editor-btn-danger" id="editor-clear">Limpar campos</button>
          </div>
          <div class="editor-io">
            <button type="button" class="editor-btn editor-btn-ghost" id="editor-export">Exportar JSON</button>
            <button type="button" class="editor-btn editor-btn-ghost" id="editor-reset">Restaurar padrão</button>
          </div>
        </div>
      </aside>`
    );

    this.panel = document.getElementById("editor-panel");
    this.form = document.getElementById("editor-form");
  },

  bindEvents() {
    document.getElementById("editor-export").addEventListener("click", () => exportResumeJson());
    document.getElementById("editor-import").addEventListener("change", (e) => this.handleImport(e));
    document.getElementById("editor-clear").addEventListener("click", () => this.handleClear());
    document.getElementById("editor-reset").addEventListener("click", () => this.handleReset());

    this.form.addEventListener("input", (e) => {
      if (e.target.matches(".editor-color-hex")) this.syncColorHex(e.target);
      this.scheduleSync();
    });

    this.form.addEventListener("change", (e) => {
      if (e.target.type === "color") {
        const hex = this.form.querySelector(`.editor-color-hex[data-for="${e.target.id}"]`);
        if (hex) hex.value = e.target.value;
      }
      this.scheduleSync();
    });

    this.form.addEventListener("click", (e) => {
      const trigger = e.target.closest(".editor-accordion-trigger");
      if (trigger) {
        this.toggleSection(trigger.dataset.section);
        return;
      }

      const addBtn = e.target.closest("[data-add]");
      if (addBtn) {
        this.addListItem(addBtn.dataset.add);
        return;
      }

      const removeBtn = e.target.closest("[data-remove]");
      if (removeBtn) {
        this.removeListItem(removeBtn.dataset.remove, Number(removeBtn.dataset.index));
        return;
      }

      const presetBtn = e.target.closest("[data-preset-id]");
      if (presetBtn) {
        this.applyPreset(presetBtn.dataset.presetId);
        return;
      }

      const layoutThemeBtn = e.target.closest("[data-layout-theme]");
      if (layoutThemeBtn) {
        this.applyLayoutTheme(layoutThemeBtn.dataset.layoutTheme);
        return;
      }

      const libraryBtn = e.target.closest("[data-library-theme]");
      if (libraryBtn) {
        this.applyLibraryTheme(libraryBtn.dataset.libraryTheme);
        return;
      }

      const deleteThemeBtn = e.target.closest("[data-delete-theme]");
      if (deleteThemeBtn) {
        this.deleteLibraryTheme(deleteThemeBtn.dataset.deleteTheme);
        return;
      }

      if (e.target.closest("#theme-save-current")) {
        this.saveCurrentTheme();
        return;
      }

      if (e.target.closest("#theme-apply-all")) {
        this.applyThemeToAll();
      }
    });
  },

  escapeAttr(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/"/g, "&quot;")
      .replace(/</g, "&lt;");
  },

  field(label, id, value, type = "text", rows, placeholder = "") {
    const safe = this.escapeAttr(value);
    const ph = this.escapeAttr(placeholder);
    if (type === "textarea") {
      return `
        <label class="editor-field">
          <span class="editor-field-label">${label}</span>
          <textarea id="${id}" name="${id}" rows="${rows || 3}" placeholder="${ph}">${safe}</textarea>
        </label>`;
    }
    return `
      <label class="editor-field">
        <span class="editor-field-label">${label}</span>
        <input type="${type}" id="${id}" name="${id}" value="${safe}" placeholder="${ph}">
      </label>`;
  },

  colorField(label, id, value) {
    const safe = this.escapeAttr(value || "#000000");
    return `
      <label class="editor-field editor-color-field">
        <span class="editor-field-label">${label}</span>
        <div class="editor-color-row">
          <input type="color" id="${id}" value="${safe}">
          <input type="text" class="editor-color-hex" data-for="${id}" value="${safe}" maxlength="7" spellcheck="false">
        </div>
      </label>`;
  },

  renderThemePresetsSection(theme) {
    const presets = getPresetsForLayout(this.layout);
    const layoutThemes = getAllLayoutThemes();
    const library = getThemeLibrary();
    const otherLayouts = Object.entries(layoutThemes).filter(([layout]) => layout !== this.layout);

    const presetCards = presets
      .map(
        (preset) => `
        <button type="button" class="theme-preset-card" data-preset-id="${preset.id}" title="${preset.name}">
          <span class="theme-preset-swatches">
            <i style="background:${preset.theme.accent}"></i>
            <i style="background:${preset.theme.sidebarBg || preset.theme.headerBg}"></i>
            <i style="background:${preset.theme.paper}"></i>
          </span>
          <span class="theme-preset-name">${preset.name}</span>
        </button>`
      )
      .join("");

    const layoutThemeCards = otherLayouts.length
      ? otherLayouts
          .map(
            ([layout, layoutTheme]) => `
            <button type="button" class="theme-layout-card" data-layout-theme="${layout}" title="Usar tema do layout ${getLayoutLabel(layout)}">
              <span class="theme-preset-swatches">
                <i style="background:${layoutTheme.accent}"></i>
                <i style="background:${layoutTheme.sidebarBg || layoutTheme.headerBg}"></i>
                <i style="background:${layoutTheme.paper}"></i>
              </span>
              <span class="theme-preset-name">${getLayoutLabel(layout)}</span>
            </button>`
          )
          .join("")
      : `<p class="editor-hint editor-hint-inline">Visite outros layouts para salvar temas distintos e reutilizá-los aqui.</p>`;

    const libraryItems = library.length
      ? library
          .map(
            (item) => `
            <div class="theme-library-item">
              <button type="button" class="theme-library-apply" data-library-theme="${item.id}">
                <span class="theme-preset-swatches">
                  <i style="background:${item.theme.accent}"></i>
                  <i style="background:${item.theme.sidebarBg || item.theme.headerBg}"></i>
                  <i style="background:${item.theme.paper}"></i>
                </span>
                <span class="theme-library-meta">
                  <strong>${this.escapeAttr(item.name)}</strong>
                  <small>${getLayoutLabel(item.sourceLayout)}</small>
                </span>
              </button>
              <button type="button" class="theme-library-delete" data-delete-theme="${item.id}" aria-label="Excluir tema">×</button>
            </div>`
          )
          .join("")
      : `<p class="editor-hint editor-hint-inline">Nenhum tema salvo ainda.</p>`;

    return `
      <p class="editor-hint">Layout atual: <strong>${getLayoutLabel(this.layout)}</strong>. Cada layout guarda seu próprio tema.</p>
      <div class="theme-section">
        <h3 class="theme-group-title">Temas recomendados</h3>
        <div class="theme-preset-grid">${presetCards}</div>
      </div>
      <div class="theme-section">
        <h3 class="theme-group-title">Usar tema de outro layout</h3>
        <div class="theme-preset-grid">${layoutThemeCards}</div>
      </div>
      <div class="theme-section">
        <h3 class="theme-group-title">Meus temas salvos</h3>
        <div class="theme-library-list">${libraryItems}</div>
        <div class="theme-actions">
          <button type="button" class="editor-btn editor-btn-ghost" id="theme-save-current">Salvar tema atual</button>
          <button type="button" class="editor-btn editor-btn-ghost" id="theme-apply-all">Aplicar em todos os layouts</button>
        </div>
      </div>
      <div class="theme-section">
        <h3 class="theme-group-title">Ajuste manual</h3>
        <div class="editor-color-grid">
          ${this.colorField("Cor de destaque", "theme_accent", theme.accent)}
          ${this.colorField("Destaque suave", "theme_accentSoft", theme.accentSoft)}
          ${this.colorField("Texto principal", "theme_text", theme.text)}
          ${this.colorField("Texto secundário", "theme_textMuted", theme.textMuted)}
          ${this.colorField("Texto claro", "theme_textLight", theme.textLight)}
          ${this.colorField("Cor das datas", "theme_date", theme.date)}
          ${this.colorField("Fundo do currículo", "theme_paper", theme.paper)}
          ${this.colorField("Fundo da página", "theme_pageBg", theme.pageBg)}
          ${this.colorField("Barra lateral", "theme_sidebarBg", theme.sidebarBg)}
          ${this.colorField("Faixa do cabeçalho", "theme_headerBg", theme.headerBg)}
        </div>
      </div>`;
  },

  applyThemeAndRefresh(theme) {
    applyTheme(theme, this.layout);
    if (this.onSave) this.onSave();
    this.buildForm(getResumeData());
    this.openSections.add("colors");
  },

  applyPreset(presetId) {
    const preset = getPresetById(presetId);
    if (!preset) return;
    this.applyThemeAndRefresh(preset.theme);
  },

  applyLayoutTheme(sourceLayout) {
    if (!copyThemeFromLayout(sourceLayout, this.layout)) {
      alert(`Nenhum tema salvo no layout ${getLayoutLabel(sourceLayout)}.`);
      return;
    }
    if (this.onSave) this.onSave();
    this.buildForm(getResumeData());
    this.openSections.add("colors");
  },

  applyLibraryTheme(id) {
    if (!applyLibraryTheme(id, this.layout)) return;
    if (this.onSave) this.onSave();
    this.buildForm(getResumeData());
    this.openSections.add("colors");
  },

  deleteLibraryTheme(id) {
    deleteLibraryTheme(id);
    this.buildForm(getResumeData());
    this.openSections.add("colors");
  },

  saveCurrentTheme() {
    const name = prompt("Nome do tema:", `Tema ${getLayoutLabel(this.layout)}`);
    if (name === null) return;
    saveCurrentThemeToLibrary(name, this.layout);
    this.buildForm(getResumeData());
    this.openSections.add("colors");
  },

  applyThemeToAll() {
    applyThemeToAllLayouts(getResumeData().theme);
    if (this.onSave) this.onSave();
    alert("Tema aplicado em todos os layouts.");
  },

  accordion(sectionId, title, content) {
    const isOpen = this.openSections.has(sectionId);
    return `
      <div class="editor-accordion ${isOpen ? "is-open" : ""}" data-section="${sectionId}">
        <button type="button" class="editor-accordion-trigger" data-section="${sectionId}">
          <span>${title}</span>
          <svg class="editor-accordion-icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fill-rule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.25a.75.75 0 01-1.06 0L5.21 8.29a.75.75 0 01.02-1.08z" clip-rule="evenodd"/>
          </svg>
        </button>
        <div class="editor-accordion-body">${content}</div>
      </div>`;
  },

  listItemHtml(prefix, index, fields, title) {
    return `
      <div class="editor-list-item" data-index="${index}">
        <div class="editor-list-item-header">
          <strong>${this.escapeAttr(title || `Item ${index + 1}`)}</strong>
          <button type="button" class="editor-remove" data-remove="${prefix}" data-index="${index}">Remover</button>
        </div>
        ${fields.map((f) => this.field(f.label, `${prefix}_${index}_${f.key}`, f.value, f.type || "text", f.rows, f.placeholder)).join("")}
      </div>`;
  },

  buildForm(data) {
    const theme = mergeTheme(data.theme);

    this.form.innerHTML = [
      this.accordion(
        "identity",
        "Identificação",
        `
        ${this.field("Nome", "name_first", data.name.first, "text", null, PLACEHOLDERS.nameFirst)}
        ${this.field("Sobrenome", "name_last", data.name.last, "text", null, PLACEHOLDERS.nameLast)}
        ${this.field("Nome completo", "name_full", data.name.full, "text", null, PLACEHOLDERS.nameFull)}
        ${this.field("Cargo / função", "role", data.role, "text", null, PLACEHOLDERS.role)}
        `
      ),
      this.accordion(
        "contact",
        "Contato",
        `
        ${this.field("Telefone", "contact_phone", data.contact.phone, "tel", null, PLACEHOLDERS.phone)}
        ${this.field("E-mail", "contact_email", data.contact.email, "email", null, PLACEHOLDERS.email)}
        ${this.field("Endereço", "contact_address", data.contact.address, "text", null, PLACEHOLDERS.address)}
        ${this.field("GitHub", "contact_github", data.contact.github, "url", null, PLACEHOLDERS.github)}
        ${this.field("Portfólio", "contact_portfolio", data.contact.portfolio, "url", null, PLACEHOLDERS.portfolio)}
        ${this.field("LinkedIn", "contact_linkedin", data.contact.linkedin, "url", null, PLACEHOLDERS.linkedin)}
        `
      ),
      this.accordion(
        "profile",
        "Perfil profissional",
        this.field("Texto do perfil", "profile", data.profile, "textarea", 6, PLACEHOLDERS.profile)
      ),
      this.accordion(
        "experience",
        "Experiência",
        `
        <div class="editor-list" id="experience-list">
          ${data.experience
            .map((item, i) =>
              this.listItemHtml(
                "exp",
                i,
                [
                  { label: "Cargo", key: "title", value: item.title, placeholder: PLACEHOLDERS.expTitle },
                  { label: "Empresa", key: "company", value: item.company, placeholder: PLACEHOLDERS.expCompany },
                  { label: "Período", key: "period", value: item.period, placeholder: PLACEHOLDERS.expPeriod },
                  { label: "Descrição", key: "description", value: item.description, type: "textarea", rows: 3, placeholder: PLACEHOLDERS.expDescription }
                ],
                item.title || `Experiência ${i + 1}`
              )
            )
            .join("")}
        </div>
        <button type="button" class="editor-add" data-add="experience">+ Adicionar experiência</button>
        `
      ),
      this.accordion(
        "education",
        "Formação acadêmica",
        `
        <div class="editor-list" id="education-list">
          ${data.education
            .map((item, i) =>
              this.listItemHtml(
                "edu",
                i,
                [
                  { label: "Curso", key: "title", value: item.title, placeholder: PLACEHOLDERS.eduTitle },
                  { label: "Instituição", key: "institution", value: item.institution, placeholder: PLACEHOLDERS.eduInstitution },
                  { label: "Período", key: "period", value: item.period, placeholder: PLACEHOLDERS.eduPeriod },
                  { label: "Detalhe", key: "detail", value: item.detail, placeholder: PLACEHOLDERS.eduDetail }
                ],
                item.title || `Formação ${i + 1}`
              )
            )
            .join("")}
        </div>
        <button type="button" class="editor-add" data-add="education">+ Adicionar formação</button>
        `
      ),
      this.accordion(
        "skills",
        "Habilidades e idiomas",
        `
        <div class="editor-list" id="skills-list">
          ${data.skills
            .map((item, i) =>
              this.listItemHtml(
                "skill",
                i,
                [
                  { label: "Categoria", key: "label", value: item.label, placeholder: PLACEHOLDERS.skillLabel },
                  { label: "Itens", key: "value", value: item.value, type: "textarea", rows: 2, placeholder: PLACEHOLDERS.skillValue }
                ],
                item.label || `Categoria ${i + 1}`
              )
            )
            .join("")}
        </div>
        <button type="button" class="editor-add" data-add="skills">+ Adicionar categoria</button>
        `
      ),
      this.accordion(
        "colors",
        "Cores e temas",
        this.renderThemePresetsSection(theme)
      )
    ].join("");
  },

  toggleSection(sectionId) {
    const item = this.form.querySelector(`.editor-accordion[data-section="${sectionId}"]`);
    if (!item) return;
    item.classList.toggle("is-open");
    if (this.openSections.has(sectionId)) this.openSections.delete(sectionId);
    else this.openSections.add(sectionId);
  },

  syncColorHex(input) {
    let value = input.value.trim();
    if (!value.startsWith("#")) value = `#${value}`;
    if (/^#[0-9a-fA-F]{6}$/.test(value)) {
      input.value = value;
      const picker = document.getElementById(input.dataset.for);
      if (picker) picker.value = value;
    }
  },

  readList(prefix, keys) {
    const items = [];
    let index = 0;
    while (document.getElementById(`${prefix}_${index}_${keys[0]}`)) {
      const item = {};
      keys.forEach((key) => {
        item[key] = document.getElementById(`${prefix}_${index}_${key}`)?.value.trim() || "";
      });
      items.push(item);
      index += 1;
    }
    return items;
  },

  collectFormData() {
    if (!this.form.querySelector("#name_first")) return getResumeData();

    return {
      name: {
        first: document.getElementById("name_first")?.value.trim() || "",
        last: document.getElementById("name_last")?.value.trim() || "",
        full: document.getElementById("name_full")?.value.trim() || ""
      },
      role: document.getElementById("role")?.value.trim() || "",
      contact: {
        phone: document.getElementById("contact_phone")?.value.trim() || "",
        email: document.getElementById("contact_email")?.value.trim() || "",
        address: document.getElementById("contact_address")?.value.trim() || "",
        github: document.getElementById("contact_github")?.value.trim() || "",
        portfolio: document.getElementById("contact_portfolio")?.value.trim() || "",
        linkedin: document.getElementById("contact_linkedin")?.value.trim() || ""
      },
      profile: document.getElementById("profile")?.value.trim() || "",
      experience: this.readList("exp", ["title", "company", "period", "description"]),
      education: this.readList("edu", ["title", "institution", "period", "detail"]),
      skills: this.readList("skill", ["label", "value"]),
      theme: {
        accent: document.getElementById("theme_accent")?.value || DEFAULT_THEME.accent,
        accentSoft: document.getElementById("theme_accentSoft")?.value || DEFAULT_THEME.accentSoft,
        text: document.getElementById("theme_text")?.value || DEFAULT_THEME.text,
        textMuted: document.getElementById("theme_textMuted")?.value || DEFAULT_THEME.textMuted,
        textLight: document.getElementById("theme_textLight")?.value || DEFAULT_THEME.textLight,
        date: document.getElementById("theme_date")?.value || DEFAULT_THEME.date,
        paper: document.getElementById("theme_paper")?.value || DEFAULT_THEME.paper,
        pageBg: document.getElementById("theme_pageBg")?.value || DEFAULT_THEME.pageBg,
        sidebarBg: document.getElementById("theme_sidebarBg")?.value || DEFAULT_THEME.sidebarBg,
        headerBg: document.getElementById("theme_headerBg")?.value || DEFAULT_THEME.headerBg
      }
    };
  },

  scheduleSync() {
    clearTimeout(this.syncTimer);
    this.syncTimer = setTimeout(() => this.sync(), 60);
  },

  sync() {
    const data = this.collectFormData();
    setResumeData(data);
    saveLayoutTheme(this.layout, data.theme);
    if (this.onSave) this.onSave();
  },

  addListItem(type) {
    const data = this.collectFormData();
    if (type === "experience") {
      data.experience.push({ title: "", company: "", period: "", description: "" });
      this.openSections.add("experience");
    } else if (type === "education") {
      data.education.push({ title: "", institution: "", period: "", detail: "" });
      this.openSections.add("education");
    } else if (type === "skills") {
      data.skills.push({ label: "", value: "" });
      this.openSections.add("skills");
    }
    setResumeData(data);
    if (this.onSave) this.onSave();
    this.buildForm(getResumeData());
  },

  removeListItem(type, index) {
    const data = this.collectFormData();
    if (type === "exp") data.experience.splice(index, 1);
    if (type === "edu") data.education.splice(index, 1);
    if (type === "skill") data.skills.splice(index, 1);
    setResumeData(data);
    if (this.onSave) this.onSave();
    this.buildForm(getResumeData());
  },

  async handleImport(e) {
    const file = e.target.files[0];
    if (!file) return;
    try {
      await importResumeJson(file);
      persistCurrentTheme(this.layout);
      if (this.onSave) this.onSave();
      this.buildForm(getResumeData());
    } catch (err) {
      alert(err.message);
    }
    e.target.value = "";
  },

  handleClear() {
    if (!confirm("Limpar todos os campos do currículo?")) return;
    clearResumeData();
    persistCurrentTheme(this.layout);
    if (this.onSave) this.onSave();
    this.buildForm(getResumeData());
  },

  async handleReset() {
    if (!confirm("Restaurar dados padrão? Conteúdo e cores serão resetados.")) return;
    await resetResumeData();
    persistCurrentTheme(this.layout);
    if (this.onSave) this.onSave();
    this.buildForm(getResumeData());
  }
};
