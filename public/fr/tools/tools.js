
const $ = id => document.getElementById(id);
const radio = (form, name) => form.querySelector(`input[name="${name}"]:checked`).value;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n, d = 1) => n.toLocaleString("fr-FR", { maximumFractionDigits: d });

/* ---------- shared bitrates ---------- */
const BITRATE = { SD: 3, HD: 5, FHD: 8, "4K": 20 };   // Mbps, typical
const HEADROOM = 1.5;
const gbPerHour = mbps => mbps * 3600 / 8 / 1000;     // decimal GB

if (document.getElementById("buffering")) {
/* ---------- 1. buffering ---------- */
function diagnose(i) {
  const need = BITRATE[i.q] * HEADROOM, r = [];
  const fits = Object.keys(BITRATE).filter(q => BITRATE[q] * HEADROOM <= i.speed).pop();
  if (i.speed < need) r.push({ s: 3, t: `Votre connexion est trop lente pour la ${i.q}`, d: `${i.q} demande environ ${fmt(need, 0)} Mbit/s. Vous avez ${fmt(i.speed, 0)}. ${fits ? `Passez en ${fits} pour une image stable, ou augmentez votre abonnement internet.` : "Même la SD aura du mal. Vérifiez votre abonnement avec votre fournisseur d’accès."}` });
  if (i.others === "yes" && i.speed < need * 2) r.push({ s: 2, t: "D’autres appareils consomment votre bande passante", d: "Téléchargements, mises à jour de jeux et appels vidéo partagent la même ligne. Mettez-les en pause pendant les matchs, ou activez la QoS de votre routeur et donnez la priorité à la TV." });
  if (i.conn === "wifi24") r.push({ s: 2, t: "Le Wi-Fi 2,4 GHz est encombré et lent", d: "Connectez-vous au réseau 5 GHz de votre routeur, ou mieux, utilisez un câble Ethernet. Sur une clé, un petit adaptateur Ethernet règle la plupart des coupures." });
  if (i.conn === "mobile") r.push({ s: 2, t: "Le débit mobile change tout le temps", d: "Le débit 4G et 5G chute quand l’antenne est chargée. Augmentez le tampon de votre lecteur et préférez le Wi-Fi pour le sport en direct." });
  if (i.when === "evening") r.push({ s: 2, t: "Votre fournisseur d’accès sature aux heures de pointe", d: "Faites un test de débit à 21 h et comparez avec le matin. Si ça chute beaucoup, contactez votre fournisseur avec les deux résultats." });
  if (i.when === "matches") r.push({ s: 2, t: "La source du flux est surchargée pendant les grands événements", d: "Quand des millions de personnes regardent en même temps, le problème vient souvent de la source, pas de chez vous. Montez le tampon du lecteur à 10 ou 15 secondes et contactez votre fournisseur de contenu." });
  if (i.when === "channels") r.push({ s: 3, t: "Le problème vient de ces chaînes, pas de votre installation", d: "Si les autres chaînes fonctionnent bien, la source de ces flux est faible. Signalez les noms exacts des chaînes à votre fournisseur de contenu." });
  if (i.when === "later") r.push({ s: 2, t: "Votre appareil chauffe ou manque de mémoire", d: "Redémarrez-le, videz le cache de l’application et fermez les autres applis. Les clés derrière la TV chauffent : une rallonge HDMI leur donne de l’air." });
  if (i.conn === "wifi5" && i.dev === "stick") r.push({ s: 1, t: "Les antennes Wi-Fi des clés sont petites", d: "Rapprochez le routeur ou ajoutez un adaptateur Ethernet si les coupures continuent." });
  if (i.q === "4K" && (i.dev === "phone" || i.dev === "stick")) r.push({ s: 1, t: "La 4K est peut-être trop pour votre appareil", d: "Certains téléphones et anciennes clés décodent mal la 4K. Essayez la Full HD : sur la plupart des écrans de moins de 55 pouces, vous ne verrez pas la différence." });
  r.push({ s: 1, t: "Ajustez les réglages de votre lecteur", d: "Augmentez la taille du tampon, essayez de passer du décodeur matériel au logiciel, et gardez l’application à jour." });
  return r.sort((a, b) => b.s - a.s).slice(0, 4);
}
function runBuf() {
  const f = $("buf-form");
  const res = diagnose({ speed: +$("buf-speed").value || 0, conn: radio(f, "conn"), q: radio(f, "bq"), when: radio(f, "when"), dev: radio(f, "dev"), others: radio(f, "others") });
  const lab = { 3: ["high", "À corriger d’abord"], 2: ["med", "Probable"], 1: ["low", "À essayer"] };
  $("buf-out").innerHTML = res.map(x => `<div class="result ${lab[x.s][0]}"><span class="pill">${lab[x.s][1]}</span><h3>${x.t}</h3><p>${x.d}</p></div>`).join("");
}
$("buf-form").addEventListener("input", runBuf);


runBuf();
}
if (document.getElementById("bandwidth")) {
/* ---------- 2. bandwidth ---------- */
let screens = ["FHD", "HD"];
function calcBandwidth(list, hours) {
  const load = list.reduce((s, q) => s + BITRATE[q], 0);
  return { load, speed: Math.ceil(load * HEADROOM), day: gbPerHour(load) * hours, month: gbPerHour(load) * hours * 30 };
}
function renderScreens() {
  $("bw-screens").innerHTML = screens.map((q, i) => `<div class="row-screen"><span class="muted">Écran ${i + 1}</span>
    <select aria-label="Qualité écran ${i + 1}" data-i="${i}">${Object.keys(BITRATE).map(k => `<option ${k === q ? "selected" : ""}>${k}</option>`).join("")}</select>
    <button class="x" type="button" data-rm="${i}" aria-label="Retirer l’écran ${i + 1}" ${screens.length < 2 ? "disabled" : ""}>×</button></div>`).join("");
  runBw();
}
function runBw() {
  const r = calcBandwidth(screens, +$("bw-hours").value || 0);
  $("bw-speed").textContent = r.speed + " Mbps";
  $("bw-load").textContent = r.load + " Mbps";
  $("bw-day").textContent = fmt(r.day) + " GB";
  $("bw-month").textContent = fmt(r.month, 0) + " GB";
}
$("bw-screens").addEventListener("change", e => { if (e.target.dataset.i) { screens[+e.target.dataset.i] = e.target.value; runBw(); } });
$("bw-screens").addEventListener("click", e => { if (e.target.dataset.rm) { screens.splice(+e.target.dataset.rm, 1); renderScreens(); } });
$("bw-add").addEventListener("click", () => { if (screens.length < 8) { screens.push("HD"); renderScreens(); } });
$("bw-hours").addEventListener("input", runBw);


renderScreens();
}
if (document.getElementById("m3u")) {
/* ---------- 3. M3U ---------- */
const URL_OK = /^(https?|rtmp|rtsp|udp|rtp):\/\/\S+$/i;
function parseM3U(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim());
  const out = { header: lines.find(Boolean) || "", entries: [], issues: [] };
  out.hasHeader = out.header.startsWith("#EXTM3U");
  out.epg = (out.header.match(/(?:url-tvg|x-tvg-url)="([^"]+)"/i) || [])[1] || "";
  let cur = null;
  lines.forEach((l, idx) => {
    const n = idx + 1;
    if (!l || l.startsWith("#EXTM3U")) return;
    if (l.startsWith("#EXTINF")) {
      if (cur) out.issues.push(`Ligne ${cur.line}: "${cur.name}" n’a pas d’URL de flux`);
      const attrs = {}; for (const m of l.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2];
      cur = { line: n, raw: l, name: (l.split(",").pop() || "").trim() || "(sans nom)", attrs };
    } else if (l.startsWith("#")) {
      if (cur && l.startsWith("#EXTGRP:")) cur.attrs["group-title"] ||= l.slice(8).trim();
      if (cur) cur.extra = (cur.extra || []).concat(l);
    } else if (cur) {
      cur.url = l; cur.urlOk = URL_OK.test(l);
      if (!cur.urlOk) out.issues.push(`Ligne ${n}: "${cur.name}" a une URL invalide`);
      out.entries.push(cur); cur = null;
    } else out.issues.push(`Ligne ${n}: URL sans ligne #EXTINF au-dessus`);
  });
  if (cur) out.issues.push(`Ligne ${cur.line}: "${cur.name}" n’a pas d’URL de flux`);
  const seenU = new Map(), seenN = new Map();
  out.entries.forEach(e => { seenU.set(e.url, (seenU.get(e.url) || 0) + 1); seenN.set(e.name.toLowerCase(), (seenN.get(e.name.toLowerCase()) || 0) + 1); });
  out.dupUrls = [...seenU.values()].reduce((s, c) => s + c - 1, 0);
  out.dupNames = [...seenN.entries()].filter(([, c]) => c > 1).length;
  out.noTvgId = out.entries.filter(e => !e.attrs["tvg-id"]).length;
  out.noLogo = out.entries.filter(e => !e.attrs["tvg-logo"]).length;
  out.groups = out.entries.reduce((m, e) => { const g = e.attrs["group-title"] || "(sans groupe)"; m[g] = (m[g] || 0) + 1; return m; }, {});
  return out;
}
function cleanM3U(p) {
  const seen = new Set(), keep = p.entries.filter(e => e.urlOk && !seen.has(e.url) && seen.add(e.url));
  return [p.hasHeader ? p.header : "#EXTM3U", ...keep.flatMap(e => [e.raw, ...(e.extra || []), e.url])].join("\n") + "\n";
}
const SAMPLE = `#EXTM3U url-tvg="https://example.com/epg.xml"
#EXTINF:-1 tvg-id="news.one" tvg-logo="https://example.com/n1.png" group-title="News",News One
https://example.com/live/news1.m3u8
#EXTINF:-1 tvg-id="" group-title="News",News Two
https://example.com/live/news2.m3u8
#EXTINF:-1 tvg-id="sport.one" group-title="Sport",Sport One
https://example.com/live/sport1.m3u8
#EXTINF:-1 tvg-id="sport.one" group-title="Sport",Sport One
https://example.com/live/sport1.m3u8
#EXTINF:-1 group-title="Sport",Sport Two
example.com/live/sport2
#EXTINF:-1 group-title="Kids",Kids One`;
let lastClean = "";
function runM3U() {
  const text = $("m3u-text").value;
  if (!text.trim()) { $("m3u-out").innerHTML = '<p class="muted">Collez d’abord une playlist ou ouvrez un fichier.</p>'; return; }
  const p = parseM3U(text); lastClean = cleanM3U(p);
  const bad = p.entries.filter(e => !e.urlOk).length;
  const removed = p.entries.length - lastClean.split("\n").filter(l => l && !l.startsWith("#")).length;
  const groups = Object.entries(p.groups).sort((a, b) => b[1] - a[1]);
  $("m3u-out").innerHTML = `
    <div><p class="muted">Chaînes trouvées</p><p class="big">${p.entries.length.toLocaleString("fr-FR")}</p></div>
    <dl class="kv">
      <dt>En-tête #EXTM3U</dt><dd>${p.hasHeader ? "OK" : "Absent"}</dd>
      <dt>Lien du guide EPG</dt><dd>${p.epg ? "Trouvé" : "Absent"}</dd>
      <dt>Groupes</dt><dd>${groups.length}</dd>
      <dt>Flux en double</dt><dd>${p.dupUrls}</dd>
      <dt>Noms utilisés plusieurs fois</dt><dd>${p.dupNames}</dd>
      <dt>URL invalides</dt><dd>${bad}</dd>
      <dt>Identifiant EPG manquant (tvg-id)</dt><dd>${p.noTvgId}</dd>
      <dt>Logo manquant</dt><dd>${p.noLogo}</dd>
    </dl>
    ${p.issues.length ? `<h3>Problèmes (${p.issues.length})</h3><ul class="issues">${p.issues.slice(0, 200).map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : '<div class="result low"><span class="pill">Propre</span><p>Aucune ligne cassée trouvée.</p></div>'}
    <div class="tablewrap"><table><thead><tr><th>Groupe</th><th>Chaînes</th></tr></thead><tbody>${groups.slice(0, 15).map(([g, c]) => `<tr><td>${esc(g)}</td><td>${c}</td></tr>`).join("")}</tbody></table></div>
    <div class="copyrow"><button class="btn btn-solid btn-sm" type="button" id="m3u-copy">Copier la playlist nettoyée</button><span class="muted" id="m3u-copied">${removed} entrée${removed === 1 ? "" : "s"} supprimée${removed === 1 ? "" : "s"} (doublons et URL invalides).</span></div>
    <p class="note">Cet outil vérifie la structure du fichier. Il ne teste pas si chaque flux est en ligne.</p>`;
}
$("m3u-run").addEventListener("click", runM3U);
$("m3u-sample").addEventListener("click", () => { $("m3u-text").value = SAMPLE; runM3U(); });
$("m3u-file").addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $("m3u-text").value = r.result; runM3U(); }; r.readAsText(f); });
$("m3u-out").addEventListener("click", async e => {
  if (e.target.id !== "m3u-copy") return;
  try { await navigator.clipboard.writeText(lastClean); $("m3u-copied").textContent = "Copié. Collez-le dans un nouveau fichier .m3u."; }
  catch { $("m3u-text").value = lastClean; $("m3u-text").select(); $("m3u-copied").textContent = "Copie bloquée par votre navigateur : la playlist nettoyée est sélectionnée dans la zone, appuyez sur Ctrl+C."; }
});



}
if (document.getElementById("mac")) {
/* ---------- 4. MAC ---------- */
function parseMac(s) {
  const hex = s.replace(/[^0-9a-f]/gi, "").toUpperCase();
  if (hex.length !== 12) return { ok: false, len: hex.length };
  const pairs = hex.match(/../g), first = parseInt(pairs[0], 16);
  return { ok: true, colon: pairs.join(":"), dash: pairs.join("-"), plain: hex.toLowerCase(), multicast: !!(first & 1), local: !!(first & 2), zero: /^0+$/.test(hex) };
}
function runMac() {
  const m = parseMac($("mac-in").value);
  if (!m.ok) { $("mac-out").innerHTML = `<div class="result high"><span class="pill">Invalide</span><p>Une adresse MAC compte 12 caractères (0 à 9, A à F). Vous en avez tapé ${m.len}.</p></div>`; return; }
  const warn = m.zero ? ["high", "Invalide", "Que des zéros, ce n’est pas une vraie adresse d’appareil."]
    : m.multicast ? ["high", "Pas une adresse d’appareil", "C’est une adresse de groupe (multicast). Vérifiez que vous l’avez bien copiée."]
    : m.local ? ["med", "Adresse aléatoire", "Cela ressemble à une adresse générée au hasard, courante sur les téléphones avec la confidentialité Wi-Fi activée. Utilisez plutôt la MAC affichée dans l’application de lecture."]
    : ["low", "Tout est bon", "Format valide pour un appareil."];
  $("mac-out").innerHTML = `<div class="result ${warn[0]}"><span class="pill">${warn[1]}</span><p>${warn[2]}</p></div>` +
    [["Standard", m.colon], ["Avec tirets", m.dash], ["Brut", m.plain]].map(([l, v]) => `<div class="fmt"><span class="muted">${l}</span><code>${v}</code><button class="btn btn-sm" type="button" data-copy="${v}">Copier</button></div>`).join("");
}
$("mac-in").addEventListener("input", runMac);
$("mac-out").addEventListener("click", async e => {
  const v = e.target.dataset.copy; if (!v) return;
  try { await navigator.clipboard.writeText(v); e.target.textContent = "Copié"; } catch { e.target.textContent = "Sélectionnez-la"; }
  setTimeout(() => { e.target.textContent = "Copier"; }, 1500);
});


runMac();
}
if (document.getElementById("match-times")) {
/* ---------- 5. match times ---------- */
const LEAGUES = [
  ["Botola Pro (Maroc)", "Africa/Casablanca"], ["Premier League (Angleterre)", "Europe/London"], ["LaLiga (Espagne)", "Europe/Madrid"],
  ["Serie A (Italie)", "Europe/Rome"], ["Bundesliga (Allemagne)", "Europe/Berlin"], ["Ligue 1 (France)", "Europe/Paris"],
  ["Ligue des champions UEFA (heure de Paris)", "Europe/Paris"], ["Saudi Pro League", "Asia/Riyadh"], ["Championnat d’Égypte", "Africa/Cairo"],
  ["Süper Lig (Turquie)", "Europe/Istanbul"], ["MLS (heure de New York)", "America/New_York"], ["Liga Portugal", "Europe/Lisbon"]
];
const CITIES = [["Casablanca", "Africa/Casablanca"], ["Paris", "Europe/Paris"], ["Londres", "Europe/London"], ["Dubaï", "Asia/Dubai"], ["Riyad", "Asia/Riyadh"], ["Le Caire", "Africa/Cairo"], ["New York", "America/New_York"], ["Montréal", "America/Toronto"]];
function tzOffset(utcMs, tz) {
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(utcMs).map(x => [x.type, x.value]));
  return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - utcMs;
}
function wallToUtc(date, time, tz) {
  const [y, mo, d] = date.split("-").map(Number), [h, mi] = time.split(":").map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  let utc = guess - tzOffset(guess, tz);
  return guess - tzOffset(utc, tz);   // second pass settles DST edges
}
const showIn = (utc, tz, opt) => new Intl.DateTimeFormat("fr-FR", { timeZone: tz, ...opt }).format(utc);
const ymd = (utc, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(utc);
function runMt() {
  const tzL = $("mt-league").value, mine = $("mt-mine").value, date = $("mt-date").value, time = $("mt-time").value;
  if (!date || !time) return;
  const utc = wallToUtc(date, time, tzL);
  $("mt-big").textContent = showIn(utc, mine, { hour: "2-digit", minute: "2-digit" });
  $("mt-day").textContent = showIn(utc, mine, { weekday: "long", day: "numeric", month: "long" }) + (ymd(utc, mine) !== date ? " (jour différent de la date de la ligue)" : "");
  $("mt-table").innerHTML = CITIES.map(([c, tz]) => `<tr><td>${c}</td><td>${showIn(utc, tz, { weekday: "short", hour: "2-digit", minute: "2-digit" })}</td></tr>`).join("");
}
$("mt-league").innerHTML = LEAGUES.map(([n, tz], i) => `<option value="${tz}" ${i === 0 ? "selected" : ""}>${n}</option>`).join("");
const myTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const zoneList = [...new Set([myTz, ...CITIES.map(c => c[1]), ...LEAGUES.map(l => l[1])])];
$("mt-mine").innerHTML = zoneList.map(z => `<option value="${z}">${z.replace(/_/g, " ")}${z === myTz ? " (détecté)" : ""}</option>`).join("");
$("mt-date").value = new Date().toLocaleDateString("en-CA");
$("mt-form").addEventListener("input", runMt);


runMt();
}
if (document.getElementById("device")) {
/* ---------- 6. device ---------- */
// To earn affiliate revenue, add your own links in the "link" fields below.
function pickDevice(tv, prio, budget) {
  const tvApp = { t: "Utilisez l’application de votre TV", d: "Aucun matériel en plus. Installez le lecteur depuis la boutique d’applications de votre TV et branchez la TV en filaire si possible.", link: "" };
  const stick = { t: "Une clé de streaming 4K", d: "Pas chère, se branche en HDMI et marche sur toutes les TV. Ajoutez un adaptateur Ethernet pour le sport en direct.", link: "" };
  const box = { t: "Une box Android TV / Google TV avec Ethernet", d: "L’option la plus stable pour le sport en direct et la 4K : plus de mémoire, meilleur refroidissement et connexion filaire.", link: "" };
  const phone = { t: "Votre téléphone ou tablette", d: "Regardez partout, et diffusez sur une TV quand vous êtes chez vous.", link: "" };
  const laptop = { t: "Un ordinateur portable avec un câble HDMI", d: "Zéro coût si vous avez déjà les deux. Bien pour commencer, moins pratique au quotidien.", link: "" };
  if (prio === "travel") return [phone, budget === "0" ? tvApp : stick];
  if (tv === "sl" || tv === "atv") {
    if ((prio === "stable" || prio === "4k") && budget === "mid") return [box, tvApp];
    return [tvApp, budget === "0" ? laptop : stick];
  }
  if (budget === "0") return [laptop, phone];
  if (budget === "mid" || prio === "stable" || prio === "4k") return budget === "low" ? [stick, box] : [box, stick];
  return [stick, box];
}
function runDv() {
  const f = $("dv-form"), [main, alt] = pickDevice(radio(f, "tv"), radio(f, "prio"), radio(f, "budget"));
  const a = x => x.link ? ` <a href="${x.link}" target="_blank" rel="noopener sponsored">Voir les modèles</a>` : "";
  $("dv-out").innerHTML = `<p class="muted">Notre choix</p><div class="result low"><h3>${main.t}</h3><p>${main.d}${a(main)}</p></div>
    <p class="muted">Bien aussi</p><div class="result"><h3>${alt.t}</h3><p>${alt.d}${a(alt)}</p></div>`;
}
$("dv-form").addEventListener("input", runDv);


runDv();
}
