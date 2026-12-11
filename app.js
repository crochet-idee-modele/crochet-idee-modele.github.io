"use strict";

const siteTitle = "Idées et modèles au crochet";
const main = document.querySelector("#main");
const dateFormat = new Intl.DateTimeFormat("fr-FR", {dateStyle: "long", timeZone: "UTC"});
const allProjects = "Tout voir";
const categories = [allProjects, "Accessoires", "Motifs", "Décoration", "Amigurumis"];
const pages = {
  about: {
    title: "À propos",
    content: "<p>Idées et modèles au crochet réunit des projets faits main pour essayer un nouveau point, composer une palette ou donner une seconde vie à ses restes de fil.</p><p>Chaque guide part d’une idée illustrée et détaille les choix de fil, les gestes à tester et les finitions qui changent le résultat.</p>"
  },
  privacy: {
    title: "Confidentialité",
    content: "<p>Les filtres du site fonctionnent dans votre navigateur. Le site fait appel à Google Fonts pour afficher ses polices de caractères.</p><p>Lorsque vous nous écrivez, votre adresse et le contenu du message sont transmis par votre messagerie. Selon l’hébergeur, la consultation du site peut aussi être enregistrée dans des journaux techniques.</p>"
  },
  terms: {
    title: "Conditions d’utilisation",
    content: "<p>Les projets sont proposés pour la pratique personnelle du crochet. Les photos illustrent des idées de réalisation. La taille et le rendu dépendent du fil, de la tension et de la finition.</p>"
  },
  contact: {
    title: "Contact",
    content: '<p>Une question sur un point ou une idée de projet à partager ?</p><p><a href="mailto:contact@carolynadamsulo-creator.github.io">Écrire à Idées et modèles au crochet</a></p>'
  }
};

let activeCategory = allProjects;
let currentView = "";

function publishedDate(post) {
  return `<time datetime="${post.isoDate}">${dateFormat.format(new Date(post.isoDate))}</time>`;
}

function card(post) {
  return `
    <article class="card" data-category="${post.category}">
      <a class="card-link" href="#${post.id}">
        <div class="card-image"><img src="${post.image}" alt="" width="1536" height="1024" loading="lazy" decoding="async"></div>
        <p class="eyebrow">${post.category} · ${post.level}</p>
        <div class="card-heading"><h3>${post.title}</h3><span class="card-arrow" aria-hidden="true">↗</span></div>
      </a>
      <div class="card-excerpt">${post.excerpt}</div>
      ${publishedDate(post)}
    </article>
  `;
}

function showHome() {
  const featured = posts.find(post => post.id === "carres-granny-fleuris");
  main.innerHTML = `
    <section class="wrap hero" aria-labelledby="home-title">
      <div class="hero-copy">
        <p class="eyebrow">Le journal du crochet</p>
        <h1 id="home-title"><span>Idées et</span> <span>modèles</span> <em>au crochet</em></h1>
        <p class="hero-description">Un carré marguerite, un sac filet et quatre autres projets à crocheter à votre rythme.</p>
        <a class="button-link" href="#patterns">Trouver mon prochain projet <span aria-hidden="true">↓</span></a>
      </div>
      <figure class="hero-visual">
        <div class="hero-photo"><img src="${featured.image}" alt="${featured.alt}" width="1536" height="1024" fetchpriority="high"></div>
        <figcaption>
          <a class="feature-link" href="#${featured.id}">
            <span><span class="eyebrow">Projet à la une</span><strong>${featured.title}</strong></span>
            <span class="feature-arrow" aria-hidden="true">↗</span>
          </a>
        </figcaption>
      </figure>
    </section>
    <section class="wrap collection" aria-labelledby="patterns">
      <div class="collection-header">
        <h2 class="collection-title" id="patterns" tabindex="-1">À vos crochets</h2>
        <div class="filters" role="group" aria-label="Filtrer les projets">
          ${categories.map(category => `<button type="button" data-filter="${category}" aria-pressed="false">${category}</button>`).join("")}
        </div>
      </div>
      <div class="grid">${posts.map(card).join("")}</div>
    </section>
  `;
  main.querySelector(".filters").addEventListener("click", event => {
    const button = event.target.closest("button[data-filter]");
    if (button) {
      activeCategory = button.dataset.filter;
      updateFilter();
    }
  });
  updateFilter();
}

function updateFilter() {
  for (const button of main.querySelectorAll("[data-filter]")) {
    button.setAttribute("aria-pressed", String(button.dataset.filter === activeCategory));
  }
  for (const item of main.querySelectorAll("[data-category]")) {
    item.hidden = activeCategory !== allProjects && item.dataset.category !== activeCategory;
  }
}

function showReadingPage(post, page) {
  const title = post?.title ?? page?.title ?? "Page introuvable";
  const details = post ? `
    <p class="eyebrow">${post.category} · ${post.level}</p>
    <h1 class="article-title">${title}</h1>
    ${publishedDate(post)}
  ` : `<h1 class="article-title">${title}</h1>`;
  const image = post
    ? `<img class="article-image" width="1536" height="1024" src="${post.image}" alt="${post.alt}">`
    : "";
  const content = post?.content ?? page?.content ?? "<p>Parcourez la collection pour retrouver votre projet.</p>";
  main.innerHTML = `
    <article class="wrap reading">
      <a class="back-link" href="#patterns"><span aria-hidden="true">←</span> Revenir aux projets</a>
      <header class="article-header">${details}</header>
      ${image}
      <div class="article-body">${content}</div>
    </article>
  `;
  document.title = `${title} | ${siteTitle}`;
}

function renderRoute(moveFocus = false) {
  const route = location.hash.slice(1);
  const home = route === "" || route === "home" || route === "patterns" || route === "main";
  const page = Object.hasOwn(pages, route) ? pages[route] : null;
  const post = posts.find(item => item.id === route || item.legacyIds.includes(route));

  for (const link of document.querySelectorAll("[data-nav]")) {
    if (link.dataset.nav === route || (link.dataset.nav === "patterns" && post)) {
      link.setAttribute("aria-current", route === "patterns" || post ? "location" : "page");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  if (home) {
    if (currentView !== "home") showHome();
    currentView = "home";
    document.title = siteTitle;
  } else {
    currentView = route;
    showReadingPage(post, page);
  }

  if (route === "patterns") {
    const heading = document.getElementById("patterns");
    if (moveFocus) heading.focus({preventScroll: true});
    heading.scrollIntoView();
  } else if (route === "main") {
    main.focus();
  } else if (moveFocus) {
    main.focus({preventScroll: true});
    window.scrollTo({top: 0, behavior: "instant"});
  }
}

document.querySelector(".skip-link").addEventListener("click", event => {
  event.preventDefault();
  main.focus();
});
window.addEventListener("hashchange", () => renderRoute(true));
renderRoute();
