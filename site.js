/* Les liens, les fiches et les exemples restent utilisables sans ce script. */
(() => {
  "use strict";
  if (typeof HTMLDialogElement === "undefined" || !HTMLDialogElement.prototype.showModal) return;
  const one = (selector, root = document) => root.querySelector(selector);
  const all = (selector, root = document) => [...root.querySelectorAll(selector)];
  const id = (value) => document.getElementById(value);
  const fragment = () => location.hash.slice(1);
  const current = (link, active, value = "true") =>
    active ? link.setAttribute("aria-current", value) : link.removeAttribute("aria-current");
  const mod = (index, size) => (index + size) % size;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const compact = matchMedia("(max-width: 840px)");
  const header = one(".masthead"),
    nav = id("menu"),
    navButton = one(".menu-button");
  const search = id("recherche"),
    details = id("fiche"),
    picture = id("photo");
  const sheets = all("#fiches .sheet"),
    filters = all(".filters a"),
    games = all(".game");
  const editorTabs = all(".editors a"),
    tools = all(".tool");
  const chapters = all('.navigation a[href^="#"]');
  const root = document.documentElement;
  const svg = (name) => {
    const image = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    image.setAttribute("aria-hidden", "true");
    image.setAttribute("focusable", "false");
    image.classList.add("ico", "i-" + name);
    const use = document.createElementNS(image.namespaceURI, "use");
    use.setAttribute("href", "#" + name);
    image.append(use);
    return image;
  };
  function control(label, direction) {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "circle";
    el.setAttribute("aria-label", label);
    el.append(svg("chevron-" + direction));
    return el;
  }
  function swipe(node, handler) {
    let origin;
    node.addEventListener(
      "touchstart",
      (e) => {
        origin = e.touches.length === 1 ? e.touches[0] : null;
      },
      { passive: true },
    );
    node.addEventListener("touchcancel", () => {
      origin = null;
    });
    node.addEventListener(
      "touchend",
      (e) => {
        if (!origin || !e.changedTouches[0]) return;
        const dx = e.changedTouches[0].clientX - origin.clientX,
          dy = e.changedTouches[0].clientY - origin.clientY;
        origin = null;
        if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) handler(dx < 0 ? 1 : -1);
      },
      { passive: true },
    );
  }
  function moveTo(element) {
    if (element) element.scrollIntoView({ block: "start", behavior: "instant" });
  }
  function focusOn(element) {
    if (!element) return;
    if (!element.matches("a,button,input,textarea,[tabindex]")) element.tabIndex = -1;
    element.focus({ preventScroll: true });
  }
  function toggleNav(show) {
    nav.classList.toggle("open", show);
    navButton.setAttribute("aria-expanded", String(show));
    navButton.setAttribute("aria-label", show ? "Fermer le menu" : "Ouvrir le menu");
  }
  navButton.addEventListener("click", () => {
    const show = !nav.classList.contains("open");
    toggleNav(show);
    if (show) focusOn(chapters[0]);
  });
  compact.addEventListener("change", () => toggleNav(false));
  document.addEventListener("pointerdown", (e) => {
    if (!header.contains(e.target)) toggleNav(false);
  });
  header.addEventListener("focusout", (e) => {
    if (e.relatedTarget && !header.contains(e.relatedTarget)) toggleNav(false);
  });
  function indicate() {
    header.classList.toggle("opaque", scrollY > 8);
    const limit = Math.min(innerHeight * 0.35, header.offsetHeight + innerHeight * 0.18);
    let found = chapters[0];
    for (const a of chapters) {
      if (id(a.hash.slice(1)).getBoundingClientRect().top <= limit) found = a;
    }
    if (scrollY + innerHeight >= root.scrollHeight - 6) found = chapters.at(-1);
    for (const a of chapters) current(a, a === found, "location");
  }
  let scheduled = false;
  function queueIndicator() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      indicate();
      scheduled = false;
    });
  }
  addEventListener("scroll", queueIndicator, { passive: true });
  addEventListener("resize", queueIndicator);
  addEventListener("pageshow", queueIndicator);

  // Une seule image prioritaire. Les autres décors chargent au premier geste.
  const stage = one(".showcase"),
    scene = one(".scene"),
    steps = all("[data-hero]");
  let slide = 0,
    request = 0;
  function feature(index) {
    index = mod(index, steps.length);
    if (index === slide) return;
    slide = index;
    const sequence = ++request;
    const entry = games.find((g) => g.dataset.link === "#" + steps[index].dataset.hero);
    const { intro, search: name, link, art } = entry.dataset;
    const cta = one(".hero-links .solid"),
      online = entry.dataset.type === "en-ligne";
    one(".hero-title").textContent = name;
    one(".hero-sub").textContent = entry.dataset.sujet;
    one(".intro h1").classList.toggle("long", name.length > 13);
    one(".intro p").textContent = intro;
    cta.href = one(".game-go", entry).href;
    one("span", cta).textContent = online ? "Jouer" : "Télécharger";
    one("svg", cta).replaceWith(svg(online ? "play" : "download"));
    one(".hero-links .outline").href = link + "-apercu";
    steps.forEach((step, i) => step.setAttribute("aria-pressed", String(i === index)));
    const panel = one(".intro-text");
    if (!reduced.matches) panel.animate([{ opacity: 0.58 }, { opacity: 1 }], { duration: 200 });
    const artNode = new Image();
    artNode.alt = "";
    artNode.className = "illustration";
    artNode.sizes = one("img", scene)?.sizes || "100vw";
    const put = () => {
      if (request !== sequence) return;
      if (artNode.parentNode !== scene) {
        if (reduced.matches || !scene.firstElementChild) scene.replaceChildren(artNode);
        else {
          artNode.classList.add("new");
          scene.append(artNode);
          setTimeout(() => {
            if (request === sequence) {
              scene.replaceChildren(artNode);
              artNode.classList.remove("new");
            }
          }, 260);
        }
      }
    };
    artNode.onload = put;
    artNode.onerror = () => {
      if (request !== sequence) return;
      if (artNode.srcset) {
        artNode.removeAttribute("srcset");
        artNode.src = "art/" + art + "-mini.webp";
      } else scene.replaceChildren();
    };
    artNode.srcset = "art/" + art + "-wide.webp 960w, art/" + art + "-large.webp 1840w";
    artNode.src = "art/" + art + "-large.webp";
  }
  steps.forEach((step, i) => step.addEventListener("click", () => feature(i)));
  one(".prev", stage).addEventListener("click", () => feature(slide - 1));
  one(".next", stage).addEventListener("click", () => feature(slide + 1));
  swipe(stage, (dir) => feature(slide + dir));
  stage.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    e.preventDefault();
    feature(slide + (e.key === "ArrowLeft" ? -1 : 1));
    if (steps.includes(e.target)) focusOn(steps[slide]);
  });

  // Le filtre, la fiche et l’outil actif s’expriment avec des ancres partageables.
  const premiere = id("video-dungeon-master"),
    youtube = one("iframe", premiere),
    youtubeURL = youtube.src;
  function filterBy(key) {
    filters.forEach((a) => current(a, a.hash === "#" + key));
    let count = 0;
    for (const game of games) {
      const type = game.dataset.type;
      const visible = key === "jeux" || key === type || (key === "telecharger" && type !== "en-ligne");
      game.hidden = !visible;
      if (visible) count++;
    }
    const hideVideo = key === "psp" || key === "en-ligne";
    if (premiere.hidden !== hideVideo) {
      premiere.hidden = hideVideo;
      // Un lecteur simplement masqué pourrait continuer à jouer en arrière-plan.
      if (hideVideo) youtube.removeAttribute("src");
      else youtube.src = youtubeURL;
    }
    one(".games").dataset.filter = key;
    one(".count").textContent = count + " jeux affichés";
  }

  // Chaque vignette garde son image jusqu'à la première trame de sa démo.
  function initDemos() {
    if (!("IntersectionObserver" in window)) return;
    const cards = new Map();
    const connection = navigator.connection;
    const automatic = () => !reduced.matches && !connection?.saveData;
    const covered = () => document.hidden || nav.classList.contains("open") || one("dialog[open]");

    function buttonFor(card) {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "demo-toggle";
      card.querySelector(".game-link").after(button);
      return button;
    }
    function updateButton(item) {
      const playing = Boolean(item.video);
      const label = (playing ? "Arrêter la démo de " : "Lire la démo de ") + item.card.dataset.search;
      item.button.hidden = !playing && !item.manual && automatic();
      item.button.setAttribute("aria-label", label);
      item.button.title = label;
      item.button.replaceChildren(svg(playing ? "pause" : "play"));
    }
    function stop(item) {
      clearTimeout(item.timer);
      item.timer = null;
      if (!item.video) return;
      const video = item.video;
      item.video = null;
      video.pause();
      video.remove();
      video.removeAttribute("src");
      video.load();
      updateButton(item);
    }
    function start(item) {
      if (item.video || item.card.hidden || covered()) return;
      const video = document.createElement("video");
      item.video = video;
      video.className = "demo";
      video.setAttribute("aria-hidden", "true");
      video.muted = video.defaultMuted = video.playsInline = video.loop = true;
      video.disablePictureInPicture = true;
      video.addEventListener("playing", () => video.classList.add("playing"), { once: true });
      function fallback() {
        if (item.video !== video) return;
        item.manual = true;
        stop(item);
      }
      video.addEventListener("error", fallback, { once: true });
      item.area.prepend(video);
      video.src = item.card.dataset.demo;
      updateButton(item);
      video.play().catch(fallback);
    }
    function schedule(item) {
      if (!item.visible || covered()) return stop(item);
      if (item.timer || item.video || item.manual || !automatic()) return;
      item.timer = setTimeout(() => {
        item.timer = null;
        if (item.visible && automatic()) start(item);
      }, 7000);
    }
    for (const card of games) {
      if (!card.dataset.demo) continue;
      const area = one(".cover-area", card);
      const item = { card, area, button: buttonFor(card), visible: false, manual: false };
      cards.set(area, item);
      updateButton(item);
      item.button.addEventListener("click", () => {
        item.manual = true;
        if (item.video) stop(item);
        else start(item);
      });
    }

    // La barre du haut et, sur mobile, les filtres collants masquent une partie de la fenêtre.
    const bar = one(".filters");
    let observer, inset;
    function observe() {
      const top = header.offsetHeight + (getComputedStyle(bar).position === "sticky" ? bar.offsetHeight : 0);
      if (inset === top) return;
      inset = top;
      observer?.disconnect();
      observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          const item = cards.get(entry.target);
          item.visible = entry.isIntersecting && entry.intersectionRatio >= 0.6;
          schedule(item);
        }
      }, { threshold: [0, 0.6], rootMargin: `-${top}px 0px 0px` });
      for (const area of cards.keys()) observer.observe(area);
    }
    observe();
    if ("ResizeObserver" in window) {
      const resize = new ResizeObserver(observe);
      resize.observe(header);
      resize.observe(bar);
    }
    const refresh = () => cards.forEach(schedule);
    const overlays = new MutationObserver(refresh);
    for (const modal of all("dialog")) overlays.observe(modal, { attributeFilter: ["open"] });
    overlays.observe(nav, { attributeFilter: ["class"] });
    document.addEventListener("visibilitychange", refresh);
    window.addEventListener("pagehide", () => cards.forEach(stop));
    window.addEventListener("pageshow", refresh);
    let autoplay = automatic();
    function preferences() {
      if (autoplay === automatic()) return;
      autoplay = automatic();
      cards.forEach((item) => {
        stop(item);
        updateButton(item);
        schedule(item);
      });
    }
    reduced.addEventListener("change", preferences);
    connection?.addEventListener?.("change", preferences);
  }
  function tabs(links, panels) {
    links[0].parentElement.setAttribute("role", "tablist");
    links.forEach((link, i) => {
      link.id = "onglet-" + panels[i].id;
      link.setAttribute("role", "tab");
      link.setAttribute("aria-controls", panels[i].id);
      panels[i].setAttribute("role", "tabpanel");
      panels[i].setAttribute("aria-labelledby", link.id);
      link.addEventListener("keydown", (e) => {
        const next = { ArrowLeft: i - 1, ArrowRight: i + 1, Home: 0, End: links.length - 1 }[e.key];
        if (next === undefined && e.key !== " ") return;
        e.preventDefault();
        const dest = links[mod(next ?? i, links.length)];
        dest.click();
        focusOn(dest);
      });
    });
    return (index) =>
      links.forEach((link, i) => {
        const on = i === index;
        link.setAttribute("aria-selected", String(on));
        link.tabIndex = on ? 0 : -1;
        panels[i].hidden = !on;
      });
  }
  const showTool = tabs(editorTabs, tools);
  const sheetTabs = new Map();
  const gallerySteps = new WeakMap();
  for (const sheet of sheets) {
    const links = all(".tabs a", sheet),
      panes = all(".pane", sheet);
    if (links.length > 1) sheetTabs.set(sheet, tabs(links, panes));
    else links[0].parentElement.removeAttribute("aria-label");
    const gallery = one(".gallery", sheet);
    if (!gallery) continue;
    const views = all("figure", gallery);
    if (views.length < 2) continue;
    const previous = control("Image précédente", "left"),
      next = control("Image suivante", "right");
    const count = document.createElement("span");
    count.setAttribute("aria-live", "polite");
    const row = document.createElement("div");
    row.className = "gallery-nav";
    let position = 0;
    function choose(delta) {
      position = mod(position + delta, views.length);
      count.textContent = position + 1 + " / " + views.length;
      views.forEach((view, i) => (view.hidden = i !== position));
    }
    row.append(previous, count, next);
    gallery.append(row);
    previous.addEventListener("click", () => choose(-1));
    next.addEventListener("click", () => choose(1));
    swipe(gallery, choose);
    gallerySteps.set(sheet, choose);
    choose(0);
  }
  details.addEventListener("keydown", (e) => {
    if (e.target.closest(".tabs") || !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const sheet = one(".sheet", details);
    if (!one(".preview:not([hidden])", sheet)) return;
    const change = gallerySteps.get(sheet);
    if (change) {
      e.preventDefault();
      change(e.key === "ArrowRight" ? 1 : -1);
    }
  });

  // Une entrée d’historique pour la fiche entière, même si on change d’onglet.
  let opener = null;
  function leaveSheet() {
    const sheet = one(".sheet", details);
    if (!sheet) return;
    details.close();
    id("fiches").append(sheet);
    if (opener?.isConnected && opener.getClientRects().length) focusOn(opener);
    opener = null;
  }
  function showSheet(sheet, preview) {
    const old = one(".sheet", details);
    if (old !== sheet) {
      if (old) leaveSheet();
      one(".mount", details).append(sheet);
      details.setAttribute("aria-labelledby", sheet.id + "-titre");
    }
    sheetTabs.get(sheet)?.(preview ? 1 : 0);
    if (!details.open) details.showModal();
    details.scrollTop = 0;
  }
  function closeDetails() {
    if (!details.open) return;
    if (history.state?.fromPortfolio) {
      history.back();
    } else {
      const anchor = one(".sheet", details).id;
      history.replaceState(null, "", "#jeux");
      leaveSheet();
      filterBy("jeux");
      moveTo(id("jeux"));
      const card = games.find((g) => g.dataset.link === "#" + anchor);
      if (card) {
        card.scrollIntoView({ block: "nearest" });
        focusOn(one("a", card));
      }
    }
  }
  details.addEventListener("cancel", (e) => {
    e.preventDefault();
    closeDetails();
  });
  function sheetFor(key) {
    return sheets.find((s) => s.id === key || (s.id + "-apercu" === key && one(".preview", s)));
  }
  function route(action = "load", source = null) {
    const key = fragment() || "accueil",
      sheet = sheetFor(key);
    if (sheet) {
      const fresh = !details.open;
      if (fresh) opener = source || document.activeElement;
      showSheet(sheet, key.endsWith("-apercu"));
      if (!fresh && source && !source.closest(".tabs")) focusOn(one("[role=tab][aria-selected=true]", sheet));
      return;
    }
    const closing = details.open;
    if (closing) leaveSheet();
    const filtered = filters.some((a) => a.hash === "#" + key);
    const index = tools.findIndex((tool) => tool.id === key);
    if (filtered) filterBy(key);
    if (key === premiere.id && premiere.hidden) filterBy("jeux");
    if (index !== -1) showTool(index);
    const target = filtered ? id("jeux") : index !== -1 ? id("developpement") : id(key);
    if (action === "click" || action === "load") {
      const stationary =
        (source?.closest(".editors,.filters") && id("jeux").getBoundingClientRect().top >= -20) ||
        source?.closest(".editors");
      if (
        !stationary ||
        !source.getClientRects().length ||
        source.getBoundingClientRect().top < header.offsetHeight
      ) {
        moveTo(target);
        if (source && !stationary && !closing) focusOn(index !== -1 ? editorTabs[index] : target);
      }
    }
    queueIndicator();
  }
  addEventListener("popstate", () => {
    for (const modal of [picture, search, id("partage")]) if (modal.open) modal.close();
    route("back");
  });

  // Recherche locale. Aucune requête, aucun envoi des mots saisis.
  const field = one("input", search),
    results = id("resultats");
  const normal = (raw) =>
    raw
      .toLocaleLowerCase("fr")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, " ")
      .trim();
  const catalog = all("[data-search]").map((node) => {
    const { search: name, group, thumb, link, keywords } = node.dataset;
    const title = normal(name);
    return {
      name,
      group,
      thumb,
      title,
      href: link || (node.matches("a") ? node.href : "#" + node.id),
      terms: normal([name, group, keywords].join(" ")),
    };
  });
  function findProjects() {
    const q = normal(field.value),
      words = q.split(" ").filter(Boolean);
    const list = catalog.filter((item) => words.every((word) => item.terms.includes(word)));
    if (q) list.sort((a, b) => Number(b.title.startsWith(q)) - Number(a.title.startsWith(q)));
    const content = document.createDocumentFragment();
    for (const result of list) {
      const row = document.createElement("li"),
        a = document.createElement("a");
      const img = new Image(),
        name = document.createElement("span"),
        group = document.createElement("small");
      img.src = result.thumb;
      img.alt = "";
      if (!result.thumb.includes("-mini") && !result.thumb.includes("essai")) img.className = "icon";
      name.textContent = result.name;
      group.textContent = result.group;
      name.append(group);
      a.href = result.href;
      a.append(img, name, svg(result.href.startsWith("#") ? "arrow-right" : "arrow-up-right"));
      row.append(a);
      content.append(row);
    }
    if (!list.length) {
      const none = document.createElement("li");
      none.className = "none";
      none.textContent = "Aucun projet trouvé. Essaie « Triforge », « PSP » ou « P2 ».";
      content.append(none);
    }
    id("search-count").textContent = list.length + " projet" + (list.length === 1 ? "" : "s");
    results.replaceChildren(content);
    results.scrollTop = 0;
  }
  function openSearch() {
    toggleNav(false);
    field.value = "";
    findProjects();
    sizeSearch();
    search.showModal();
    if (document.activeElement !== field) field.focus({ preventScroll: true });
    window.visualViewport?.addEventListener("resize", sizeSearch);
  }
  function sizeSearch() {
    const view = window.visualViewport;
    if (view && view.scale === 1) search.style.setProperty("--visible-height", view.height + "px");
  }
  search.addEventListener("close", () => window.visualViewport?.removeEventListener("resize", sizeSearch));
  one(".clear-query", search).addEventListener("click", () => {
    field.value = "";
    field.focus({ preventScroll: true });
    findProjects();
  });
  one(".search-open").addEventListener("click", openSearch);
  field.addEventListener("input", findProjects);
  search.addEventListener("keydown", (e) => {
    const items = all("a", results),
      index = items.indexOf(e.target);
    if (e.key === "Enter" && e.target === field) {
      if (items.length) {
        e.preventDefault();
        items[0].click();
      }
      return;
    }
    if (!["ArrowDown", "ArrowUp"].includes(e.key) || !items.length) return;
    e.preventDefault();
    if (e.key === "ArrowUp" && index === 0) {
      field.focus();
      return;
    }
    const i = e.key === "ArrowDown" ? index + 1 : index < 0 ? items.length - 1 : index - 1;
    items[mod(i, items.length)].focus();
  });
  document.addEventListener("keydown", (e) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || one("dialog[open]")) return;
    if (e.key === "/" && !e.target.matches("input,textarea,[contenteditable]")) {
      e.preventDefault();
      openSearch();
    } else if (e.key === "Escape" && nav.classList.contains("open")) {
      toggleNav(false);
      navButton.focus();
    }
  });

  // Images agrandies et copie avec solution de repli sur les anciens navigateurs.
  const zoom = one(".zoom", picture);
  function enlarge(link) {
    const small = one("img", link),
      big = one("img", zoom);
    if (!small) return;
    big.src = link.href;
    big.alt = small.alt;
    id("legende").textContent = small.alt;
    zoom.classList.remove("enlarged");
    picture.showModal();
    zoom.scrollTo(0, 0);
  }
  zoom.addEventListener("click", (event) => {
    const rect = zoom.getBoundingClientRect();
    const fractionX = (event.clientX - rect.left) / rect.width,
      fractionY = (event.clientY - rect.top) / rect.height;
    if (!zoom.classList.toggle("enlarged")) {
      zoom.scrollTo(0, 0);
      return;
    }
    zoom.scrollTo(
      zoom.scrollWidth * fractionX - zoom.clientWidth / 2,
      zoom.scrollHeight * fractionY - zoom.clientHeight / 2,
    );
  });
  const pending = new WeakMap();
  async function copy(button, value) {
    try {
      await navigator.clipboard.writeText(value);
      clearTimeout(pending.get(button));
      const isCode = button.classList.contains("copy-code");
      const label = button.dataset.label ?? button.getAttribute("aria-label");
      button.dataset.label = label;
      button.dataset.done = "true";
      button.setAttribute("aria-label", "Copié");
      one("svg", button).replaceWith(svg("check"));
      one("span", button).textContent = "Copié";
      pending.set(
        button,
        setTimeout(() => {
          delete button.dataset.done;
          button.setAttribute("aria-label", label);
          one("svg", button).replaceWith(svg(isCode ? "copy" : "link"));
          one("span", button).textContent = isCode ? "Copier" : "Copier le lien";
        }, 1700),
      );
    } catch {
      const share = id("partage"),
        area = one("textarea", share);
      area.value = value;
      share.showModal();
      area.focus();
      area.select();
    }
  }
  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return;
    const button = e.target.closest("a,button");
    if (!button) return;
    if (button.hasAttribute("data-close")) {
      e.preventDefault();
      const dialog = button.closest("dialog");
      if (dialog === details) closeDetails();
      else dialog?.close();
      return;
    }
    if (button.matches(".view-picture")) {
      if (!button.classList.contains("media-error")) {
        e.preventDefault();
        enlarge(button);
      }
      return;
    }
    if (button.matches(".copy,.copy-code")) {
      copy(
        button,
        button.matches(".copy") ? location.href : one("code", button.closest(".source-demo")).textContent,
      );
      return;
    }
    if (!button.matches("a")) return;
    const isResult = button.closest("#resultats");
    if (isResult) search.close();
    if (button.closest(".masthead")) toggleNav(false);
    if (!button.hash || button.origin !== location.origin || button.pathname !== location.pathname) return;
    const key = button.hash.slice(1);
    if (!id(key)) return;
    e.preventDefault();
    const sheet = sheetFor(key);
    if (location.hash !== button.hash) {
      if (sheet && details.open) history.replaceState(history.state, "", button.hash);
      else history.pushState(sheet ? { fromPortfolio: true } : null, "", button.hash);
    }
    route("click", isResult ? one(".search-open") : button);
  });
  for (const modal of all("dialog")) {
    let beganOutside = false;
    function outside(e) {
      const b = modal.getBoundingClientRect();
      return e.clientX < b.left || e.clientX > b.right || e.clientY < b.top || e.clientY > b.bottom;
    }
    modal.addEventListener("pointerdown", (e) => {
      beganOutside = e.target === modal && outside(e);
    });
    modal.addEventListener("click", (e) => {
      if (beganOutside && e.target === modal && outside(e)) {
        if (modal === details) closeDetails();
        else modal.close();
      }
      beganOutside = false;
    });
  }

  // Deux séquences de même durée. Conserver le même instant pour la comparaison.
  const players = all(".video-frame"),
    trials = all(".trials button");
  let activeTrial = 0;
  function markError(frame) {
    frame.classList.add("error");
  }
  async function play(frame) {
    const film = one("video", frame);
    try {
      film.controls = true;
      await film.play();
    } catch (err) {
      if (film.error || err.name === "NotSupportedError") markError(frame);
      else one(".watch", frame).hidden = true;
    }
  }
  for (const frame of players) {
    const film = one("video", frame),
      watch = one(".watch", frame);
    film.addEventListener("error", () => markError(frame));
    if (film.error) markError(frame);
    watch.addEventListener("click", () => {
      play(frame);
      film.focus({ preventScroll: true });
    });
    film.controls = false;
    film.addEventListener("play", () => {
      film.controls = true;
      watch.hidden = true;
      if (document.activeElement === watch) focusOn(film);
    });
    film.addEventListener("loadedmetadata", () => {
      if (frame.dataset.seek) film.currentTime = Number(frame.dataset.seek);
      delete frame.dataset.seek;
    });
  }
  function trial(index) {
    const previous = one("video", players[activeTrial]);
    const time = previous.ended ? 0 : previous.currentTime;
    const resume = !previous.paused && !previous.ended;
    previous.pause();
    activeTrial = index;
    trials.forEach((button, i) => {
      button.setAttribute("aria-pressed", String(i === index));
      players[i].hidden = i !== index;
    });
    const frame = players[index],
      next = one("video", frame);
    one(".speed").textContent = frame.dataset.rate;
    one(".result").textContent = index === 0 ? "Au-dessus" : "En dessous";
    if (next.readyState >= 1) next.currentTime = time;
    else if (time > 0) {
      frame.dataset.seek = String(time);
      next.preload = "auto";
      next.load();
    }
    if (resume) play(frame);
  }
  trials.forEach((b, i) => {
    b.addEventListener("click", () => {
      if (activeTrial !== i) trial(i);
    });
    b.addEventListener("keydown", (e) => {
      if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
      e.preventDefault();
      trials[1 - i].focus();
      trial(1 - i);
    });
  });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) one("video", players[activeTrial]).pause();
  });
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      if (!entries[0].isIntersecting) one("video", players[activeTrial]).pause();
    });
    observer.observe(one(".film"));
  }

  function fallback(img) {
    if (img.matches(".illustration")) {
      if (img.hasAttribute("srcset")) {
        img.removeAttribute("srcset");
        img.src = "art/emberburrow-mini.webp";
      } else img.classList.add("failed");
      return;
    }
    if (img.closest(".view-picture")) {
      const link = img.closest(".view-picture");
      if (!link.classList.contains("media-error")) {
        link.classList.add("media-error");
        const message = document.createElement("span");
        message.textContent = "Aperçu indisponible. " + img.alt;
        link.replaceChildren(message);
        link.removeAttribute("href");
        link.removeAttribute("aria-label");
      }
    } else if (img.closest(".cover-area")) {
      const area = img.closest(".cover-area");
      area.classList.add("media-error");
      img.hidden = true;
    } else if (!img.closest("#photo")) img.hidden = true;
  }
  for (const img of all("img[src]")) {
    img.addEventListener("error", () => fallback(img));
    if (img.complete && !img.naturalWidth) fallback(img);
  }
  filterBy("jeux");
  showTool(0);
  trial(0);
  root.classList.add("interactive");
  route();
  indicate();
  initDemos();
})();
