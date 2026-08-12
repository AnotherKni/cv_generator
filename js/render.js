function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showText(value, placeholder) {
  const text = String(value ?? "").trim();
  if (text) return escapeHtml(text);
  return `<span class="field-placeholder">${escapeHtml(placeholder)}</span>`;
}

function showLink(href, value, placeholder) {
  const text = String(value ?? "").trim();
  if (!text) return `<span class="field-placeholder">${escapeHtml(placeholder)}</span>`;
  const url = String(href || "").trim();
  if (!url || url === "#") {
    return `<span>${escapeHtml(text)}</span>`;
  }
  return `<a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(text)}</a>`;
}

function renderContactLink(label, url, placeholder) {
  const href = normalizeUrl(url);
  const text = linkDisplay(url);
  return `
    <div class="contact-item">
      <span class="contact-label">${escapeHtml(label)}</span>
      ${showLink(href, text, placeholder)}
    </div>`;
}

function showEmail(value) {
  const text = String(value ?? "").trim();
  if (!text) return `<span class="field-placeholder">${escapeHtml(PLACEHOLDERS.email)}</span>`;
  return `<a href="mailto:${escapeHtml(text)}">${escapeHtml(text)}</a>`;
}

function renderEntryExtra(extra, isEducation) {
  const text = String(extra ?? "").trim();
  if (isEducation) {
    if (!text) return "";
    return `<p class="entry-description">${escapeHtml(text)}</p>`;
  }
  return `<p class="entry-description">${showText(extra, PLACEHOLDERS.expDescription)}</p>`;
}

function renderEntries(entries, detailKey) {
  if (!entries.length) {
    const msg =
      detailKey === "detail" ? PLACEHOLDERS.emptyEducation : PLACEHOLDERS.emptyExperience;
    return `<p class="section-empty">${escapeHtml(msg)}</p>`;
  }

  return entries
    .map((entry) => {
      const isEducation = detailKey === "detail";
      const title = showText(
        entry.title,
        isEducation ? PLACEHOLDERS.eduTitle : PLACEHOLDERS.expTitle
      );
      const org = showText(
        isEducation ? entry.institution : entry.company,
        isEducation ? PLACEHOLDERS.eduInstitution : PLACEHOLDERS.expCompany
      );
      const period = showText(entry.period, PLACEHOLDERS.expPeriod);
      const extra = isEducation ? entry.detail : entry.description;

      return `
      <article class="entry">
        <div class="entry-header">
          <div>
            <h3 class="entry-title">${title}</h3>
            <p class="entry-company">${org}</p>
          </div>
          <time class="entry-date">${period}</time>
        </div>
        ${renderEntryExtra(extra, isEducation)}
      </article>`;
    })
    .join("");
}

function renderSkills() {
  const resumeData = getResumeData();
  if (!resumeData.skills.length) {
    return `<p class="section-empty">${escapeHtml(PLACEHOLDERS.emptySkills)}</p>`;
  }

  return resumeData.skills
    .map(
      (skill) => `
      <div class="skill-group">
        <h3 class="skill-label">${showText(skill.label, PLACEHOLDERS.skillLabel)}</h3>
        <p>${showText(skill.value, PLACEHOLDERS.skillValue)}</p>
      </div>`
    )
    .join("");
}

function renderContact() {
  const { contact } = getResumeData();
  return `
    <div class="contact-item">
      <span class="contact-label">Telefone</span>
      ${showLink(contact.phoneHref || "#", contact.phone, PLACEHOLDERS.phone)}
    </div>
    <div class="contact-item">
      <span class="contact-label">E-mail</span>
      ${showEmail(contact.email)}
    </div>
    <div class="contact-item">
      <span class="contact-label">Endereço</span>
      <span>${showText(contact.address, PLACEHOLDERS.address)}</span>
    </div>
    ${renderContactLink("GitHub", contact.github, PLACEHOLDERS.github)}
    ${renderContactLink("Portfólio", contact.portfolio, PLACEHOLDERS.portfolio)}
    ${renderContactLink("LinkedIn", contact.linkedin, PLACEHOLDERS.linkedin)}`;
}

function renderClassic(container) {
  const resumeData = getResumeData();
  container.innerHTML = `
    <header class="header">
      <div class="header-main">
        <h1 class="name">${showText(resumeData.name.first, PLACEHOLDERS.nameFirst)} <span>${showText(resumeData.name.last, PLACEHOLDERS.nameLast)}</span></h1>
        <p class="full-name">${showText(resumeData.name.full, PLACEHOLDERS.nameFull)}</p>
        <p class="role">${showText(resumeData.role, PLACEHOLDERS.role)}</p>
      </div>
      <address class="contact">${renderContact()}</address>
    </header>
    <section class="section">
      <h2 class="section-title">Perfil Profissional</h2>
      <p class="profile-text">${showText(resumeData.profile, PLACEHOLDERS.profile)}</p>
    </section>
    <section class="section">
      <h2 class="section-title">Experiência</h2>
      ${renderEntries(resumeData.experience)}
    </section>
    <section class="section">
      <h2 class="section-title">Formação Acadêmica</h2>
      ${renderEntries(resumeData.education, "detail")}
    </section>
    <section class="section">
      <h2 class="section-title">Habilidades e Idiomas</h2>
      <div class="skills-grid">${renderSkills()}</div>
    </section>`;
}

function renderSidebar(container) {
  const resumeData = getResumeData();
  container.innerHTML = `
    <div class="sidebar-backdrop" aria-hidden="true"></div>
    <aside class="sidebar">
      <div class="sidebar-header">
        <h1 class="name">${showText(resumeData.name.first, PLACEHOLDERS.nameFirst)}<br>${showText(resumeData.name.last, PLACEHOLDERS.nameLast)}</h1>
        <p class="role">${showText(resumeData.role, PLACEHOLDERS.role)}</p>
      </div>
      <address class="contact">${renderContact()}</address>
      <section class="sidebar-section">
        <h2 class="section-title">Habilidades e Idiomas</h2>
        <div class="skills-list">${renderSkills()}</div>
      </section>
    </aside>
    <div class="main-content">
      <p class="full-name">${showText(resumeData.name.full, PLACEHOLDERS.nameFull)}</p>
      <section class="section">
        <h2 class="section-title">Perfil Profissional</h2>
        <p class="profile-text">${showText(resumeData.profile, PLACEHOLDERS.profile)}</p>
      </section>
      <section class="section">
        <h2 class="section-title">Experiência</h2>
        ${renderEntries(resumeData.experience)}
      </section>
      <section class="section">
        <h2 class="section-title">Formação Acadêmica</h2>
        ${renderEntries(resumeData.education, "detail")}
      </section>
    </div>`;
}

function renderMinimal(container) {
  const resumeData = getResumeData();
  container.innerHTML = `
    <header class="header">
      <h1 class="name">${showText(resumeData.name.first, PLACEHOLDERS.nameFirst)} ${showText(resumeData.name.last, PLACEHOLDERS.nameLast)}</h1>
      <p class="role">${showText(resumeData.role, PLACEHOLDERS.role)}</p>
      <div class="contact-row">
        <span>${showText(resumeData.contact.phone, PLACEHOLDERS.phone)}</span>
        <span class="sep">·</span>
        ${showEmail(resumeData.contact.email)}
        <span class="sep">·</span>
        <span>${showText(resumeData.contact.address, PLACEHOLDERS.address)}</span>
        <span class="sep">·</span>
        ${showLink(normalizeUrl(resumeData.contact.github), linkDisplay(resumeData.contact.github), PLACEHOLDERS.github)}
        <span class="sep">·</span>
        ${showLink(normalizeUrl(resumeData.contact.portfolio), linkDisplay(resumeData.contact.portfolio), PLACEHOLDERS.portfolio)}
        <span class="sep">·</span>
        ${showLink(normalizeUrl(resumeData.contact.linkedin), linkDisplay(resumeData.contact.linkedin), PLACEHOLDERS.linkedin)}
      </div>
    </header>
    <section class="section">
      <h2 class="section-title">Perfil</h2>
      <p class="profile-text">${showText(resumeData.profile, PLACEHOLDERS.profile)}</p>
    </section>
    <section class="section">
      <h2 class="section-title">Experiência</h2>
      ${renderEntries(resumeData.experience)}
    </section>
    <section class="section">
      <h2 class="section-title">Formação</h2>
      ${renderEntries(resumeData.education, "detail")}
    </section>
    <section class="section">
      <h2 class="section-title">Habilidades</h2>
      <div class="skills-inline">${renderSkills()}</div>
    </section>`;
}

function renderExecutive(container) {
  const resumeData = getResumeData();
  container.innerHTML = `
    <header class="header-band">
      <div class="header-inner">
        <div>
          <h1 class="name">${showText(resumeData.name.first, PLACEHOLDERS.nameFirst)} ${showText(resumeData.name.last, PLACEHOLDERS.nameLast)}</h1>
          <p class="full-name">${showText(resumeData.name.full, PLACEHOLDERS.nameFull)}</p>
          <p class="role">${showText(resumeData.role, PLACEHOLDERS.role)}</p>
        </div>
        <address class="contact">${renderContact()}</address>
      </div>
    </header>
    <div class="body-content">
      <section class="section">
        <h2 class="section-title">Perfil Profissional</h2>
        <p class="profile-text">${showText(resumeData.profile, PLACEHOLDERS.profile)}</p>
      </section>
      <section class="section">
        <h2 class="section-title">Experiência Profissional</h2>
        ${renderEntries(resumeData.experience)}
      </section>
      <section class="section">
        <h2 class="section-title">Formação Acadêmica</h2>
        ${renderEntries(resumeData.education, "detail")}
      </section>
      <section class="section">
        <h2 class="section-title">Competências</h2>
        <div class="skills-grid">${renderSkills()}</div>
      </section>
    </div>`;
}

function renderCreativeChip(href, text, placeholder) {
  const label = String(text ?? "").trim();
  if (!label) {
    return `<span class="chip field-placeholder">${escapeHtml(placeholder)}</span>`;
  }
  const url = String(href || "").trim();
  if (!url) {
    return `<span class="chip">${escapeHtml(label)}</span>`;
  }
  return `<a href="${escapeHtml(url)}" class="chip" target="_blank" rel="noopener noreferrer">${escapeHtml(label)}</a>`;
}

function renderCreative(container) {
  const resumeData = getResumeData();
  const phoneText = String(resumeData.contact.phone ?? "").trim();
  const emailText = String(resumeData.contact.email ?? "").trim();
  const addressText = String(resumeData.contact.address ?? "").trim();

  container.innerHTML = `
    <header class="header">
      <div class="header-accent"></div>
      <div class="header-content">
        <h1 class="name">${showText(resumeData.name.first, PLACEHOLDERS.nameFirst)} <em>${showText(resumeData.name.last, PLACEHOLDERS.nameLast)}</em></h1>
        <p class="role">${showText(resumeData.role, PLACEHOLDERS.role)}</p>
        <div class="contact-chips">
          ${renderCreativeChip(resumeData.contact.phoneHref, phoneText, PLACEHOLDERS.phone)}
          ${renderCreativeChip(emailText ? `mailto:${emailText}` : "", emailText, PLACEHOLDERS.email)}
          ${renderCreativeChip("", addressText, PLACEHOLDERS.address)}
          ${renderCreativeChip(
            normalizeUrl(resumeData.contact.github),
            linkDisplay(resumeData.contact.github),
            PLACEHOLDERS.github
          )}
          ${renderCreativeChip(
            normalizeUrl(resumeData.contact.portfolio),
            linkDisplay(resumeData.contact.portfolio),
            PLACEHOLDERS.portfolio
          )}
          ${renderCreativeChip(
            normalizeUrl(resumeData.contact.linkedin),
            linkDisplay(resumeData.contact.linkedin),
            PLACEHOLDERS.linkedin
          )}
        </div>
      </div>
    </header>
    <div class="content-grid">
      <div class="content-main">
        <section class="section">
          <h2 class="section-title"><span>01</span> Perfil</h2>
          <p class="profile-text">${showText(resumeData.profile, PLACEHOLDERS.profile)}</p>
        </section>
        <section class="section">
          <h2 class="section-title"><span>02</span> Experiência</h2>
          ${renderEntries(resumeData.experience)}
        </section>
        <section class="section">
          <h2 class="section-title"><span>03</span> Formação</h2>
          ${renderEntries(resumeData.education, "detail")}
        </section>
      </div>
      <aside class="content-aside">
        <section class="section">
          <h2 class="section-title"><span>04</span> Skills</h2>
          <div class="skills-tags">${renderSkills()}</div>
        </section>
      </aside>
    </div>`;
}

const renderers = {
  classic: renderClassic,
  sidebar: renderSidebar,
  minimal: renderMinimal,
  executive: renderExecutive,
  creative: renderCreative
};

function renderResume(container, layout) {
  const renderer = renderers[layout] || renderClassic;
  renderer(container);
}
