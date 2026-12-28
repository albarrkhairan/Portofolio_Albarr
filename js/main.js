(() => {
  const $ = (s, r = document) => r.querySelector(s);
  let lang = "id";
  try { lang = localStorage.getItem("lang") || "id"; } catch (e) {}
  const t = x => Array.isArray(x) ? x[lang === "en" ? 1 : 0] : x;
  const u = k => t(UI[k]);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const link = (label, url, cls = "btn") => url
    ? `<a class="${cls}" href="${esc(url)}" target="_blank" rel="noopener">${esc(label)} ↗</a>`
    : `<span class="${cls} off">${esc(u("nodoc"))}</span>`;
  let openId = null;

  let heroDone = false, gi = 0, lb = { list: [], i: 0 };
  const src = f => "assets/img/" + f;
  const pad = n => String(n).padStart(2, "0");
  const grp = k => (k === "proj" ? PROJECTS.find(x => x.id === openId).img : k === "pubs" ? PUBS.map(p => [p.img, UI.loa]) : k === "asdos" ? EXP[4].img : k === "km" ? EXP[0].img : OTHERS[3].img).map(g => [src(g[0]), t(g[1])]);
  const strip = (k, list) => `<div class="strip">${list.map((g, i) => `<button data-g="${k}" data-i="${i}" aria-label="${esc(t(g[1]))}"><img src="${src(g[0])}" alt="${esc(t(g[1]))}" loading="lazy"></button>`).join("")}</div>`;
  function lbShow(list, i) {
    lb = { list, i: (i + list.length) % list.length };
    const g = lb.list[lb.i], d = $("#lb");
    $("#lb-img").src = g[0]; $("#lb-img").alt = g[1]; $("#lb-cap").textContent = g[1];
    $("#lb-cnt").textContent = `${pad(lb.i + 1)} / ${pad(list.length)}`;
    d.classList.toggle("one", list.length < 2);
    if (!d.open) d.showModal();
  }
  function setSlide(i) {
    const p = PROJECTS.find(x => x.id === openId); if (!p || !p.img.length || !$("#gv")) return;
    const n = p.img.length, v = $("#gv"); gi = (i + n) % n; const g = p.img[gi];
    v.style.opacity = 0;
    setTimeout(() => { v.src = src(g[0]); v.alt = t(g[1]); v.style.opacity = 1; }, 130);
    $("#gcap").textContent = t(g[1]); $("#gc").textContent = `${pad(gi + 1)} / ${pad(n)}`;
    document.querySelectorAll(".th").forEach((b, k) => b.classList.toggle("on", k === gi));
  }
  function galleryHTML(p) {
    if (!p.img.length) return "";
    return `<div class="gx${p.img.length < 2 ? " one" : ""}"><div class="view"><img id="gv" src="${src(p.img[0][0])}" alt=""><button class="nav prev" data-gs="-1" aria-label="Previous">‹</button><button class="nav next" data-gs="1" aria-label="Next">›</button><span class="mono cnt" id="gc"></span><button class="mono zoom" data-gz>${lang === "id" ? "Perbesar" : "Enlarge"} ⤢</button></div><p class="mono gcap" id="gcap"></p><div class="thumbs">${p.img.map((g, k) => `<button class="th" data-gt="${k}" aria-label="${esc(t(g[1]))}"><img src="${src(g[0])}" alt="" loading="lazy"></button>`).join("")}</div></div>`;
  }

  function paintTheme() {
    const d = document.documentElement.dataset.theme === "dark", id = lang === "id";
    $("#theme").innerHTML = d ? `<span>☀</span><span class="tx"> ${id ? "Terang" : "Light"}</span>` : `<span>☾</span><span class="tx"> ${id ? "Gelap" : "Dark"}</span>`;
    $("#theme").setAttribute("aria-label", id ? (d ? "Ganti ke mode terang" : "Ganti ke mode gelap") : (d ? "Switch to light mode" : "Switch to dark mode"));
  }

  function fit() {
    const st = $("#stage"); if (!st) return;
    const el = st.querySelector(".nm.back .in");
    st.style.setProperty("--fs", "100px");
    const w = el.getBoundingClientRect().width; if (!w) return;
    st.style.setProperty("--fs", Math.min(100 * st.clientWidth * .94 / w, st.clientHeight * .34) + "px");
  }

  function projectBody(p) {
    const n = p.stats.length, stats = `<div class="stats" style="--cols:${n % 3 === 0 ? 3 : n}">${p.stats.map(s => `<div><span class="mono">${esc(t(s[1]))}</span><b class="${s[0].length > 9 ? "sm" : ""}">${esc(s[0])}</b></div>`).join("")}</div>`;
    const gal = galleryHTML(p);
    const secs = UI.sec.map((h, i) => {
      let inner;
      if (i === 6) inner = `<div class="btns">${p.docs.length ? p.docs.map(d => link(t(d[0]), d[1])).join("") : `<p class="note">${esc(u("na"))}</p>`}</div>`;
      else {
        const [para, list] = p.s[i];
        inner = para === "NA" ? `<p class="note">${esc(u("na"))}</p>` : (para ? `<p>${esc(t(para))}</p>` : "") + (list ? `<ul>${list.map(l => `<li>${esc(t(l))}</li>`).join("")}</ul>` : "");
      }
      return `<section class="ms${i === 6 ? " last" : ""}"><div><span class="mono">0${i + 1}</span><h3>${esc(t(h))}</h3></div><div>${inner}</div></section>`;
    }).join("");
    return stats + gal + secs;
  }

  function openProject(id) {
    const p = PROJECTS.find(x => x.id === id); if (!p) return;
    openId = id; const st = $("#pm").scrollTop;
    $("#pm").innerHTML = `<div class="mh"><div><span class="mono">${esc(t(p.cat))}</span><h2>${esc(p.title)}</h2></div><button class="x" data-close>${esc(u("close"))} ✕</button></div><div class="mb">${projectBody(p)}</div>`;
    if (!$("#pm").open) $("#pm").showModal();
    setSlide(gi); $("#pm").scrollTop = st;
  }

  /* gooey nav */
  let curId = "", hov = null;
  const GOO = '<span class="goo" aria-hidden="true"><i class="bl a"></i><i class="bl b"></i></span>';
  function gooMove(el, snap) {
    const nav = $("#nav"), g = nav.querySelector(".goo"); if (!g) return;
    const r = el && el.getBoundingClientRect();
    if (!r || !r.width) { g.classList.remove("show"); return; }
    if (!g.dataset.r) { snap = true; g.dataset.r = 1; }
    const n = nav.getBoundingClientRect();
    if (snap) g.classList.add("snap");
    [...g.children].forEach(b => { b.style.width = r.width + "px"; b.style.height = r.height + "px"; b.style.transform = `translate(${r.left - n.left}px,${r.top - n.top}px)`; });
    g.classList.add("show");
    if (snap) { void g.offsetWidth; g.classList.remove("snap"); }
  }
  function gooSync(snap) { gooMove(curId ? $('#nav a[href="#' + curId + '"]') : null, snap); }

  function render() {
    document.documentElement.lang = lang;
    document.title = CONFIG.name + " | Finance Portfolio";
    $("#nav").innerHTML = GOO + UI.nav.map(n => `<a href="#${n[0]}">${esc(t(n[1]))}</a>`).join(""); $("#nav").classList.add("has-goo"); gooSync(true);
    $("#lang").textContent = lang === "id" ? "EN" : "ID";
    paintTheme();
    const gl = lang === "id" ? "IPK 3,85/4,00 · Cum Laude" : "GPA 3.85/4.00 · Cum Laude", nm = `<i class="in"><span>Albarr</span> <span>Khairan</span></i>`;
    $("#hero-in").innerHTML = `<div class="stage${heroDone ? " st" : ""}" id="stage"><div class="gridl"></div>
      <div class="top mono"><span>2026</span></div><div class="slab"></div><span class="plabel mono">${esc(CONFIG.name)}</span>
      <div class="nm back" aria-hidden="true">${nm}</div>
      <img class="cut" src="assets/img/profile-cutout.webp" alt="${esc(CONFIG.name)}" width="1000" height="1333" fetchpriority="high">
      <div class="nm front" aria-hidden="true">${nm}</div>
      <h1 class="sr">${esc(CONFIG.name)}, ${esc(UI.headline)}</h1>
      <p class="cap l">${esc(UI.headline)}<br>${esc(UI.loc)}</p><p class="cap r">Universitas Trisakti<br>${gl}</p></div>
      <div class="wrap hband"><p class="d">${esc(u("hero"))}</p><div class="btns"><a class="btn fill" href="#projects">${esc(u("viewProjects"))}</a><a class="btn" href="${CONFIG.cv}" download>${esc(u("cv"))}</a></div></div>`;
    heroDone = true; fit();
    $("#about-in").innerHTML = `<div>${ABOUT.map(a => `<p>${esc(t(a))}</p>`).join("")}</div><div class="edu"><span class="mono">${lang === "id" ? "Pendidikan" : "Education"}</span><dl>${UI.eduRows.map((r, i) => `<dt class="mono">${["Univ.", lang === "id" ? "Gelar" : "Degree", lang === "id" ? "Peminatan" : "Major", lang === "id" ? "Periode" : "Period"][i]}</dt><dd>${esc(t(r))}</dd>`).join("")}</dl><div class="gpa">3.85<span class="mono"> / 4.00 GPA</span></div></div>`;
    $("#skills-in").innerHTML = `<h3>${lang === "id" ? "Keahlian" : "Skills"}</h3><dl>${SKILLS.map(k => `<dt>${esc(t(k[0]))}</dt><dd>${esc(k[1])}</dd>`).join("")}</dl>`;
    $("#exp-in").innerHTML = EXP.map((e, i) => `<details${i === 0 ? " open" : ""}><summary><span class="mono">${esc(t(e.per))}</span><span><h3>${esc(e.org)}</h3><span>${esc(t(e.role))}</span></span></summary><div class="body">${e.duties ? `<ul>${e.duties.map(d => `<li>${esc(t(d))}</li>`).join("")}</ul>` : `<p class="note">${esc(u("noduty"))}</p>`}${e.img ? strip(i ? "asdos" : "km", e.img) : ""}</div></details>`).join("");
    $("#proj-in").innerHTML = PROJECTS.map((p, i) => `<button class="prow" data-p="${p.id}" aria-label="${esc(p.title)}"><span class="mono idx">0${i + 1}</span><span class="pt">${p.img.length ? `<img src="${src(p.img[0][0])}" alt="" loading="lazy">` : `<i class="mono">${esc(u("thesis"))}</i>`}</span><span><span class="mono cat">${esc(t(p.cat))}</span><h3>${esc(p.title)}</h3></span><span class="num">${esc(p.key[0])}<small>${esc(t(p.key[1]))}</small></span><span class="go">+</span></button>`).join("");
    $("#other-in").innerHTML = OTHERS.map(o => `<div class="cell"><h3>${esc(t(o.t))}</h3><p>${esc(t(o.d))}</p>${o.img ? strip("zw", o.img) : ""}${o.u || o.img ? link(u("doc"), o.u, "btn") : ""}</div>`).join("");
    $("#pub-in").innerHTML = PUBS.map((p, i) => `<div class="pub"><div><h3>${esc(p.t)}</h3><p class="mono">${esc(t(p.v))}</p></div><button data-g="pubs" data-i="${i}"><img src="assets/img/${p.img}" alt="${esc(u("loa"))}" loading="lazy"></button></div>`).join("") +
      `<div class="pub"><div><span class="mono">${esc(u("thesis"))} · Universitas Trisakti · 2026</span><h3>Pengaruh Financial Factors dan Corporate Governance Terhadap Financial Performance Perusahaan Sektor Consumer Cyclicals di Indonesia</h3><button class="btn" data-p="thesis">${esc(u("open"))}</button></div></div>`;
    $("#aw-in").innerHTML = AWARDS.map(a => `<div><b>${esc(a[0])}</b><h3>${esc(t(a[1]))}</h3><span class="mono">${esc(t(a[2]))}</span></div>`).join("");
    $("#contact-in").innerHTML = `<a class="mail" href="mailto:${CONFIG.email}">${CONFIG.email}</a><p>${esc(u("contactLead"))}</p><div class="cl"><div><span class="mono">LinkedIn</span><br><a href="${CONFIG.linkedin}" target="_blank" rel="noopener">linkedin.com/in/albarrkhairan</a></div>${CONFIG.github ? `<div><span class="mono">GitHub</span><br><a href="${CONFIG.github}" target="_blank" rel="noopener">${esc(CONFIG.github.replace(/^https?:\/\//, ""))}</a></div>` : ""}<div><span class="mono">${lang === "id" ? "Lokasi" : "Location"}</span><br>${esc(UI.loc)}</div></div><a class="btn fill" href="${CONFIG.cv}" download>${esc(u("cv"))}</a>`;
    [["about", "about"], ["exp", "experience"], ["proj", "projects"], ["acad", "academic"], ["aw", "achievements"], ["contact", "contact"]].forEach(([k, id], i) => {
      const h = $(`#${id} .sh`); if (h) h.innerHTML = `<span class="mono">0${i + 2} / ${esc(t(UI.nav.find(n => n[0] === id)[1]))}</span><h2>${esc(t(UI[k]))}</h2>`;
    });
    $("#other-h").textContent = u("other"); $("#pub-h").textContent = u("pubs");
    $("#foot").textContent = `© 2026 ${CONFIG.name} · Jakarta, Indonesia`;
    if (openId && $("#pm").open) openProject(openId);
  }

  document.addEventListener("click", e => {
    const p = e.target.closest("[data-p]"); if (p) { gi = 0; return openProject(p.dataset.p); }
    const g = e.target.closest("[data-g]"); if (g) return lbShow(grp(g.dataset.g), +g.dataset.i);
    if (e.target.closest("[data-gz],#gv")) return lbShow(grp("proj"), gi);
    const gs = e.target.closest("[data-gs]"); if (gs) return setSlide(gi + +gs.dataset.gs);
    const gt = e.target.closest("[data-gt]"); if (gt) return setSlide(+gt.dataset.gt);
    const ls = e.target.closest("[data-ls]"); if (ls) return lbShow(lb.list, lb.i + +ls.dataset.ls);
    if (e.target.closest("[data-close]")) { const d = e.target.closest("dialog"); d.close(); }
    else if (e.target.tagName === "DIALOG") e.target.close();
    if (e.target.closest("#nav a")) $("#nav").classList.remove("open");
  });
  $("#lang").addEventListener("click", () => { lang = lang === "id" ? "en" : "id"; try { localStorage.setItem("lang", lang); } catch (e) {} render(); });
  $("#theme").addEventListener("click", () => {
    const n = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = n;
    try { localStorage.setItem("theme", n); } catch (e) {}
    paintTheme();
  });
  $(".burger").addEventListener("click", ev => { const o = $("#nav").classList.toggle("open"); ev.currentTarget.setAttribute("aria-expanded", o); if (o) requestAnimationFrame(() => gooSync(true)); });
  $("#pm").addEventListener("close", () => { openId = null; });

  document.addEventListener("keydown", e => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (!d) return;
    if ($("#lb").open) lbShow(lb.list, lb.i + d); else if ($("#pm").open) setSlide(gi + d);
  });
  let sx = 0;
  document.addEventListener("touchstart", e => { sx = e.touches[0].clientX; }, { passive: true });
  document.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) < 50) return; const d = dx < 0 ? 1 : -1;
    if ($("#lb").open) lbShow(lb.list, lb.i + d); else if ($("#pm").open && e.target.closest(".view")) setSlide(gi + d);
  }, { passive: true });

  render();
  let rf; addEventListener("resize", () => { cancelAnimationFrame(rf); rf = requestAnimationFrame(fit); });
  if (document.fonts) document.fonts.ready.then(fit);
  const hero = $("#hero");
  if (matchMedia("(hover:hover)").matches && !matchMedia("(prefers-reduced-motion:reduce)").matches)
    hero.addEventListener("mousemove", e => { const r = hero.getBoundingClientRect(); hero.style.setProperty("--mx", ((e.clientX - r.left) / r.width - .5) * 2); hero.style.setProperty("--my", ((e.clientY - r.top) / r.height - .5) * 2); });

  const links = () => document.querySelectorAll("#nav a");
  const io = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) { curId = en.target.id; links().forEach(a => a.classList.toggle("on", a.getAttribute("href") === "#" + en.target.id)); if (!hov) gooSync(); }
  }), { rootMargin: "-40% 0px -55% 0px" });
  document.querySelectorAll("main section[id]").forEach(s => io.observe(s));
  const rv = new IntersectionObserver(es => es.forEach(en => { if (en.isIntersecting) { en.target.classList.add("in"); rv.unobserve(en.target); } }), { threshold: .08 });
  document.querySelectorAll(".sh").forEach(s => { s.classList.add("rv"); rv.observe(s); });
  const nv = $("#nav"), hv = e => { const a = e.target.closest("a"); if (a) { hov = a; gooMove(a); } }, lv = () => { hov = null; gooSync(); };
  nv.addEventListener("mouseover", hv); nv.addEventListener("focusin", hv);
  nv.addEventListener("mouseleave", lv); nv.addEventListener("focusout", lv);
  addEventListener("resize", () => gooSync(true));
  if (document.fonts) document.fonts.ready.then(() => gooSync(true));

  /* liquid glass: sorotan mengikuti kursor + refraksi (Chromium desktop) */
  const hw = $("header .wrap");
  if (matchMedia("(hover:hover)").matches) {
    if (/Chrome\//.test(navigator.userAgent)) document.documentElement.classList.add("lg-refract");
    hw.addEventListener("pointermove", e => { const r = hw.getBoundingClientRect(); hw.style.setProperty("--gx", (e.clientX - r.left) + "px"); hw.style.setProperty("--gy", (e.clientY - r.top) + "px"); });
  }
  /* progres scroll + tombol kembali ke atas */
  const tt = $(".totop"), rt = document.documentElement; let tk = 0;
  const onScroll = () => { tk = 0; const h = rt.scrollHeight - innerHeight; rt.style.setProperty("--sp", h > 0 ? Math.min(1, scrollY / h).toFixed(4) : 0); tt.classList.toggle("show", scrollY > 700); };
  addEventListener("scroll", () => { if (!tk) tk = requestAnimationFrame(onScroll); }, { passive: true }); onScroll();
  tt.addEventListener("click", () => scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }));
})();
