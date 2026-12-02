// Criado por Luan Carvalho

const elements = {
  description: document.getElementById("metaDescription"),
  error: document.getElementById("loadError"),
  footerBrand: document.getElementById("footerBrand"),
  footerCopyright: document.getElementById("footerCopyright"),
  footerDisclaimer: document.getElementById("footerDisclaimer"),
  headline: document.getElementById("profileHeadline"),
  linksSections: document.getElementById("linksSections"),
  meta: document.getElementById("profileMeta"),
  name: document.getElementById("profileName"),
  photo: document.getElementById("profilePhoto"),
  photoWrap: document.getElementById("profilePhotoWrap"),
  bio: document.getElementById("profileBio"),
  siteLabel: document.getElementById("siteLabel")
};

function addMetaItem(icon, text) {
  if (!text) return;

  const item = document.createElement("span");
  item.className = "meta-item";

  const symbol = document.createElement("span");
  symbol.className = "meta-icon";
  symbol.setAttribute("aria-hidden", "true");
  symbol.textContent = icon;

  const label = document.createElement("span");
  label.textContent = text;

  item.append(symbol, label);
  elements.meta.appendChild(item);
}

function getAge(birthDate) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthDate || "");
  if (!match) return "";

  const [, yearText, monthText, dayText] = match;
  const year = Number(yearText);
  const month = Number(monthText);
  const day = Number(dayText);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return "";

  const now = new Date();
  let age = now.getFullYear() - year;
  if (now.getMonth() < month - 1 || (now.getMonth() === month - 1 && now.getDate() < day)) age--;
  if (age < 0) return "";
  return `${age} ${age === 1 ? "ano" : "anos"}`;
}

function createLinkCard(link) {
  const card = document.createElement("a");
  card.className = "link-card";
  card.href = link.url;

  if (/^https?:\/\//i.test(link.url)) {
    card.target = "_blank";
    card.rel = "noopener noreferrer";
  }

  if (link.iconCharacter) {
    const iconCharacter = document.createElement("span");
    iconCharacter.className = "link-icon-character";
    iconCharacter.setAttribute("aria-hidden", "true");
    const glyph = document.createElement("span");
    glyph.className = "link-icon-glyph";
    glyph.textContent = link.iconCharacter;
    iconCharacter.appendChild(glyph);
    card.appendChild(iconCharacter);
  } else if (link.icon) {
    const icon = document.createElement("img");
    icon.className = "link-icon";
    icon.src = link.icon;
    icon.alt = "";
    icon.loading = "lazy";
    card.appendChild(icon);
  } else {
    const monogram = document.createElement("span");
    monogram.className = "link-monogram";
    monogram.setAttribute("aria-hidden", "true");
    monogram.textContent = (link.name || "?").trim().charAt(0).toUpperCase();
    card.appendChild(monogram);
  }

  const copy = document.createElement("span");
  copy.className = "link-copy";

  const name = document.createElement("span");
  name.className = "link-name";
  name.textContent = link.name || link.url;
  copy.appendChild(name);

  if (link.description) {
    const description = document.createElement("span");
    description.className = "link-description";
    description.textContent = link.description;
    copy.appendChild(description);
  }

  const arrow = document.createElement("span");
  arrow.className = "link-arrow";
  arrow.setAttribute("aria-hidden", "true");
  arrow.textContent = "↗";
  card.append(copy, arrow);

  return card;
}

function renderSections(sections) {
  sections.forEach((section, index) => {
    const sectionElement = document.createElement("section");
    sectionElement.className = "link-section";

    const header = document.createElement("header");
    header.className = "link-section-header";

    const heading = document.createElement("h3");
    heading.id = `link-section-${index}`;
    heading.textContent = section.title;
    sectionElement.setAttribute("aria-labelledby", heading.id);
    header.appendChild(heading);

    if (section.description) {
      const description = document.createElement("p");
      description.className = "link-section-description";
      description.textContent = section.description;
      header.appendChild(description);
    }

    const links = document.createElement("div");
    links.className = "link-list";
    (section.links || []).forEach(link => links.appendChild(createLinkCard(link)));

    sectionElement.append(header, links);
    elements.linksSections.appendChild(sectionElement);
  });
}

function applyTheme(theme) {
  const root = document.documentElement;
  const variables = {
    background: "--color-bg",
    surface: "--color-surface",
    accent: "--color-accent"
  };

  Object.entries(variables).forEach(([key, variable]) => {
    if (theme && theme[key]) root.style.setProperty(variable, theme[key]);
  });
}

function renderProfile(profile) {
  const { site = {}, profile: person = {}, sections = [], footer = {} } = profile;
  const displayName = person.displayName || person.name || site.title || "Meu Hub";

  document.documentElement.lang = site.language || "pt-BR";
  document.title = site.title || displayName;
  elements.description.content = site.description || "";
  elements.siteLabel.textContent = site.label || "MEU HUB";
  elements.name.textContent = displayName;
  elements.headline.textContent = person.headline || "";
  elements.bio.textContent = person.bio || "";
  elements.headline.hidden = !person.headline;
  elements.bio.hidden = !person.bio;
  elements.photo.src = person.photo || "";
  elements.photo.alt = person.photoAlt || `Foto de ${displayName}`;
  elements.photoWrap.hidden = !person.photo;

  if (person.location) addMetaItem("⌖", person.location);
  if (person.showAge && person.birthDate) {
    const age = getAge(person.birthDate);
    if (age) addMetaItem("✳", age);
  }
  elements.meta.hidden = elements.meta.childElementCount === 0;

  renderSections(sections);
  applyTheme(site.theme);

  elements.footerBrand.textContent = footer.brand || site.title || displayName;
  elements.footerCopyright.textContent = (footer.copyright || "").replaceAll("{year}", new Date().getFullYear());
  elements.footerDisclaimer.textContent = footer.disclaimer || "";
}

async function loadProfile() {
  try {
    const response = await fetch("perfil.json");
    if (!response.ok) throw new Error(`Falha ao carregar perfil.json (HTTP ${response.status}).`);

    renderProfile(await response.json());
  } catch (error) {
    console.error("Não foi possível carregar o perfil.", error);
    elements.error.textContent = "Não foi possível carregar os dados do perfil. Tente recarregar a página.";
    elements.error.hidden = false;
  }
}

loadProfile();
