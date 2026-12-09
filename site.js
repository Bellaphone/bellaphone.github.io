(() => {
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
for (const el of $$("[data-js-only]")) el.hidden = false;
const tl = document.querySelector("[role=tablist]");
if (tl) {
  const tabs = $$("[role=tab]", tl), panels = tabs.map((t) => document.getElementById(t.getAttribute("aria-controls")));
  panels.forEach((p, i) => { p.setAttribute("role", "tabpanel"); p.setAttribute("aria-labelledby", tabs[i].id); });
  const select = (i, focus, save) => {
    tabs.forEach((t, j) => { t.setAttribute("aria-selected", i === j); t.tabIndex = i === j ? 0 : -1; panels[j].hidden = i !== j; });
    if (focus) tabs[i].focus();
    const v = tabs[i].dataset.v, q = v === "opti" ? "" : "?v=" + v;
    for (const a of $$("a[data-keepv]")) a.search = q;
    if (save) history.replaceState(null, "", location.pathname + q + location.hash);
  };
  const want = new URLSearchParams(location.search).get("v");
  select(Math.max(0, tabs.findIndex((t) => t.dataset.v === want)), false, false);
  tabs.forEach((t, i) => {
    t.addEventListener("click", () => select(i, false, true));
    t.addEventListener("keydown", (e) => {
      const n = e.key === "ArrowRight" ? (i + 1) % tabs.length : e.key === "ArrowLeft" ? (i - 1 + tabs.length) % tabs.length : e.key === "Home" ? 0 : e.key === "End" ? tabs.length - 1 : -1;
      if (n >= 0) { e.preventDefault(); select(n, true, true); }
    });
  });
}
// lignee jouee : la meme dans chaque palier de la fiche, retenue d'une fiche a l'autre
const lr = $$("input[name^=lr-]");
if (lr.length) {
  let want = null;
  try { want = localStorage.getItem("bp-lin"); } catch (e) {}
  for (const i of lr) if (i.value === want) i.checked = true;
  for (const i of lr) i.addEventListener("change", () => {
    try { localStorage.setItem("bp-lin", i.value); } catch (e) {}
    for (const j of lr) if (j.value === i.value) j.checked = true;
  });
}
for (const s of $$(".slot[data-piece]")) s.addEventListener("click", (e) => {
  const d = document.getElementById(s.dataset.piece);
  if (!d) return;
  e.preventDefault();
  d.open = true;
  const sm = d.querySelector("summary");
  sm.scrollIntoView({ block: "center" });
  sm.focus({ preventScroll: true });
});
const pkd = document.getElementById("pk-data"), pkf = document.querySelector("[data-picker]"), pv = document.querySelector("[data-pv]");
if (pkd && pkf && pv) {
  const D = JSON.parse(pkd.textContent), nf = new Intl.NumberFormat(D.loc), VS = ["opti", "acc", "pa"], q = (s) => pv.querySelector(s);
  const sel = () => { const f = new FormData(pkf), n = f.get("n"), v = f.get("v"), np = f.get("s") === "np"; return { n: n, v: v, np: np, j: D.lv.indexOf(+n), k: VS.indexOf(v) + (np ? 3 : 0) }; };
  const url = (p, s) => D.base + "/builds/" + p + "/" + s.n + (s.np ? "-np" : "") + ".html" + (s.v === "opti" ? "" : "?v=" + s.v);
  // apercu : personnage et chiffres du profil survole ou focalise, au niveau et au palier choisis
  const show = (a) => {
    const s = sel(), p = a.dataset.p, d = D.d[p][s.j][s.k];
    for (const o of $$(".ptile")) o.classList.toggle("on", o === a);
    pv.dataset.pv = p;
    pv.style.cssText = a.style.cssText;
    q("[data-pv-name]").replaceChildren(...a.querySelector(".pt-name").cloneNode(true).childNodes);
    q("[data-pv-sub]").textContent = D.lvl + " " + s.n + " \u00b7 " + D.v[s.v] + (D.sc ? " \u00b7 " + D.sc[s.np ? 1 : 0] : "");
    q("[data-pv-img]").src = d ? D.lk[d[4]] : D.art;
    q("[data-pv-main]").textContent = d ? nf.format(d[3]) : D.na;
    q("[data-pv-lbl]").textContent = d ? D.m[p] : "";
    for (const c of pv.querySelectorAll("[data-pv-c]")) c.textContent = d ? d[+c.dataset.pvC] : D.nc;
    q("[data-pv-ok]").hidden = !(d && d[5]);
    const ln = d && d[6] >= 0 ? D.ln[d[6]] : null;
    q("[data-pv-lin]").hidden = !ln;
    if (ln) { q("[data-pv-ln]").textContent = ln[0]; q("[data-pv-lin] .ln-dot").style.setProperty("--c", ln[1]); }
    q("[data-pv-go]").href = a.href;
    q("[data-pv-path]").href = D.base + "/builds/" + p + "/";
  };
  const pa = pkf.querySelector('input[name="v"][value="pa"]');
  const draw = () => {
    let s = sel();
    // +1 PA absent a ce niveau (avant 20, et au 200 ou 12 PA est deja le minimum) : option grisee, retour sur Opti
    pa.disabled = !Object.values(D.d).some((x) => x[s.j][2] || x[s.j][5]);
    if (pa.disabled && pa.checked) { pkf.querySelector('input[name="v"][value="opti"]').checked = true; s = sel(); }
    for (const a of $$(".ptile")) {
      const p = a.dataset.p, d = D.d[p][s.j][s.k], b = document.createElement("b");
      a.href = url(p, s);
      a.classList.toggle("na", !d);
      b.textContent = d ? nf.format(d[3]) : "";
      a.querySelector("[data-main]").replaceChildren(...(d ? [b, " " + D.m[p]] : [D.na]));
      if (d) new Image().src = D.lk[d[4]]; // precharge : le survol change le personnage sans attente
    }
    show(document.querySelector('.ptile[data-p="' + pv.dataset.pv + '"]'));
  };
  for (const a of $$(".ptile")) { a.addEventListener("mouseenter", () => show(a)); a.addEventListener("focus", () => show(a)); }
  pkf.addEventListener("change", draw);
  draw();
}
const bx = document.querySelector("[data-bx]");
if (bx) bx.addEventListener("change", () => { const np = new FormData(bx).get("s") === "np"; for (const a of $$(".bx-lv a")) a.href = a.href.replace(/(-np)?\.html$/, (np ? "-np" : "") + ".html"); });
// grimoire : le filtre grise les faces d'un autre element sans casser les paires
const fl = $$(".filters button");
fl.forEach((b) => b.addEventListener("click", () => {
  for (const o of fl) o.setAttribute("aria-pressed", o === b);
  for (const s of $$(".sp-side[data-el]")) s.classList.toggle("dim", !!b.dataset.el && s.dataset.el !== b.dataset.el);
}));
const cd = document.getElementById("cmp-data");
if (cd) {
  const D = JSON.parse(cd.textContent), st = { m: "bt", v: "opti", s: "" }, nf = new Intl.NumberFormat(D.loc);
  const draw = () => {
    const M = D.d[st.v + st.s][st.m];
    const cr = D.lv.map((_, j) => { const xs = M.map((r) => r[j]).filter((x) => x != null); return xs.length ? [Math.min(...xs), Math.max(...xs)] : [0, 0]; });
    for (const td of $$("[data-cmp] td[data-k]")) {
      const k = +td.dataset.k, j = +td.dataset.j, x = M[k][j], lo = cr[j][0], hi = cr[j][1];
      td.className = x == null ? "na" : x === hi ? "top" : "";
      td.style.setProperty("--h", x == null || hi <= lo ? 0 : ((x - lo) / (hi - lo)).toFixed(2));
      if (x == null) { const ab = document.createElement("abbr"); ab.title = D.na; ab.textContent = D.nc; td.replaceChildren(ab); continue; }
      const a = document.createElement("a");
      a.href = D.base + "/builds/" + D.ids[k] + "/" + D.lv[j] + st.s + ".html" + (st.v === "acc" ? "?v=acc" : "");
      a.textContent = nf.format(x);
      td.replaceChildren(a);
    }
  };
  for (const b of $$(".seg button")) b.addEventListener("click", () => {
    const key = ["m", "v", "s"].find((x) => x in b.dataset);
    st[key] = b.dataset[key];
    for (const o of $$(".seg button")) if (key in o.dataset) o.setAttribute("aria-pressed", o === b);
    draw();
  });
}
// analyse : niveau, palier et parchemins redessinent le tableau avec les fonctions du build
const ad = document.getElementById("ana-data"), af = document.querySelector("[data-ana]");
if (ad && af) {
  function anaRank(M) {
  const R = [0, 1, 2].map((j) => M.map((r) => 1 + M.filter((o) => o[j] > r[j]).length));
  const s = M.map((_, i) => R[0][i] + R[1][i] + R[2][i]);
  const beats = (o, r) => o[0] >= r[0] && o[1] >= r[1] && o[2] >= r[2] && (o[0] > r[0] || o[1] > r[1] || o[2] > r[2]);
  const dom = M.map((r) => M.reduce((b, o, k) => beats(o, r) && (b < 0 || s[k] < s[b]) ? k : b, -1));
  return { R, s, dom };
}
  function anaOrd(n, fr) {
  return fr ? (n === 1 ? "1er" : n + "e") : n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
}
  function anaRows(M, o) {
  const { R, s, dom } = anaRank(M), best = Math.min(...s);
  const order = M.map((_, i) => i).sort((a, b) => s[a] - s[b] || R[0][a] - R[0][b] || a - b);
  const mx = [0, 1, 2].map((j) => Math.max(...M.map((r) => r[j]))); // colonne a zero (niveau 1 sans soin) : ni rang ni or
  return order.map((i) => "<tr" + (s[i] === best ? ' class="win"' : "") + '><th scope="row"><a class="cmp-p" href="' + o.url(i) + '">' + o.nm[i] + "</a></th>"
    + [0, 1, 2].map((j) => mx[j] > 0 ? '<td class="num' + (R[j][i] === 1 ? " top" : "") + '">' + o.nf(M[i][j]) + ' <span class="ord">' + anaOrd(R[j][i], o.fr) + "</span></td>" : '<td class="num faint">' + o.nf(M[i][j]) + "</td>").join("")
    + '<td class="num">' + o.nf(M[i][3]) + '</td><td class="num poly">' + s[i] + '</td><td class="dom">' + (dom[i] < 0 ? '<span class="faint">' + o.none + "</span>" : o.pn[dom[i]]) + "</td></tr>").join("");
}
  const D = JSON.parse(ad.textContent), nf = new Intl.NumberFormat(D.loc), tb = document.querySelector("[data-ana-body]"), cap = document.querySelector("[data-ana-cap]");
  let LD = null;
  const draw = async () => {
    const f = new FormData(af), n = f.get("n"), v = f.get("v"), s = f.get("s") === "np" ? "-np" : "", l = f.get("l") || "";
    if (l && !LD) { try { LD = await (await fetch("/ana-lin.json")).json(); } catch (e) { return; } }
    tb.innerHTML = anaRows((l ? LD[v + s + "|" + l] : D.d[v + s])[D.lv.indexOf(+n)], { nm: D.nm, pn: D.pn, fr: D.fr, none: D.none, nf: (x) => nf.format(x), url: (i) => D.base + "/builds/" + D.ids[i] + "/" + n + s + ".html" + (v === "acc" ? "?v=acc" : "") });
    cap.textContent = D.cap.replace("{n}", n).replace("{v}", D.v[v]).replace("{s}", D.sc[s ? 1 : 0]) + (l ? " · " + D.lnLbl + " " + D.ln[l] : "");
  };
  af.addEventListener("change", draw);
  draw();
}
for (const b of $$("[data-copy]")) b.addEventListener("click", async () => {
  const st = b.parentElement.querySelector("[data-copy-status]");
  try { await navigator.clipboard.writeText(document.getElementById(b.dataset.copy).content.textContent); st.textContent = b.dataset.ok; }
  catch { st.textContent = b.dataset.ko; }
});
})();
