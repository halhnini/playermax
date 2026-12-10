
const $ = id => document.getElementById(id);
const radio = (form, name) => form.querySelector(`input[name="${name}"]:checked`).value;
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const fmt = (n, d = 1) => n.toLocaleString("es-ES", { maximumFractionDigits: d });

/* ---------- shared bitrates ---------- */
const BITRATE = { SD: 3, HD: 5, FHD: 8, "4K": 20 };   // Mbps, typical
const HEADROOM = 1.5;
const gbPerHour = mbps => mbps * 3600 / 8 / 1000;     // decimal GB

if (document.getElementById("buffering")) {
/* ---------- 1. buffering ---------- */
function diagnose(i) {
  const need = BITRATE[i.q] * HEADROOM, r = [];
  const fits = Object.keys(BITRATE).filter(q => BITRATE[q] * HEADROOM <= i.speed).pop();
  if (i.speed < need) r.push({ s: 3, t: `Tu conexión es demasiado lenta para ${i.q}`, d: `${i.q} necesita unos ${fmt(need, 0)} Mbps. Tienes ${fmt(i.speed, 0)}. ${fits ? `Cambia a ${fits} para una imagen estable o mejora tu tarifa de internet.` : "Incluso SD irá justo. Revisa tu tarifa con tu proveedor de internet."}` });
  if (i.others === "yes" && i.speed < need * 2) r.push({ s: 2, t: "Otros dispositivos se comen tu ancho de banda", d: "Descargas, actualizaciones de juegos y videollamadas comparten la misma línea. Páusalas durante los partidos o activa QoS en el router y da prioridad a la TV." });
  if (i.conn === "wifi24") r.push({ s: 2, t: "El Wi-Fi de 2,4 GHz está saturado y es lento", d: "Conéctate a la red de 5 GHz del router o, mejor aún, usa un cable Ethernet. En un stick, un pequeño adaptador Ethernet soluciona casi todos los cortes." });
  if (i.conn === "mobile") r.push({ s: 2, t: "La velocidad de los datos móviles cambia todo el tiempo", d: "La velocidad 4G y 5G baja cuando la antena está saturada. Aumenta el búfer del reproductor y usa Wi-Fi para el deporte en directo." });
  if (i.when === "evening") r.push({ s: 2, t: "Tu proveedor de internet se satura en horas punta", d: "Haz un test de velocidad a las 21:00 y compáralo con el de la mañana. Si baja mucho, contacta con tu proveedor con ambos resultados." });
  if (i.when === "matches") r.push({ s: 2, t: "La fuente de la emisión se satura en los grandes eventos", d: "Cuando millones de personas miran a la vez, el problema suele estar en el origen, no en tu casa. Sube el búfer a 10 o 15 segundos y contacta con tu proveedor de contenidos." });
  if (i.when === "channels") r.push({ s: 3, t: "El problema son esos canales, no tu instalación", d: "Si los demás canales van bien, la fuente de esas emisiones es débil. Indica los nombres exactos de los canales a tu proveedor de contenidos." });
  if (i.when === "later") r.push({ s: 2, t: "Tu dispositivo se calienta o se queda sin memoria", d: "Reinícialo, borra la caché de la app y cierra otras apps. Los sticks detrás de la TV se calientan: un alargador HDMI les da aire." });
  if (i.conn === "wifi5" && i.dev === "stick") r.push({ s: 1, t: "Las antenas Wi-Fi de los sticks son pequeñas", d: "Acerca el router o añade un adaptador Ethernet si siguen los cortes." });
  if (i.q === "4K" && (i.dev === "phone" || i.dev === "stick")) r.push({ s: 1, t: "Puede que el 4K sea demasiado para tu dispositivo", d: "Algunos móviles y sticks antiguos decodifican mal el 4K. Prueba Full HD: en la mayoría de pantallas de menos de 55 pulgadas no notarás la diferencia." });
  r.push({ s: 1, t: "Ajusta la configuración del reproductor", d: "Aumenta el búfer, prueba a cambiar entre decodificador por hardware y por software, y mantén la app actualizada." });
  return r.sort((a, b) => b.s - a.s).slice(0, 4);
}
function runBuf() {
  const f = $("buf-form");
  const res = diagnose({ speed: +$("buf-speed").value || 0, conn: radio(f, "conn"), q: radio(f, "bq"), when: radio(f, "when"), dev: radio(f, "dev"), others: radio(f, "others") });
  const lab = { 3: ["high", "Arreglar primero"], 2: ["med", "Probable"], 1: ["low", "Vale la pena probar"] };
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
  $("bw-screens").innerHTML = screens.map((q, i) => `<div class="row-screen"><span class="muted">Pantalla ${i + 1}</span>
    <select aria-label="Calidad pantalla ${i + 1}" data-i="${i}">${Object.keys(BITRATE).map(k => `<option ${k === q ? "selected" : ""}>${k}</option>`).join("")}</select>
    <button class="x" type="button" data-rm="${i}" aria-label="Quitar pantalla ${i + 1}" ${screens.length < 2 ? "disabled" : ""}>×</button></div>`).join("");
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
      if (cur) out.issues.push(`Línea ${cur.line}: "${cur.name}" no tiene URL de emisión`);
      const attrs = {}; for (const m of l.matchAll(/([\w-]+)="([^"]*)"/g)) attrs[m[1].toLowerCase()] = m[2];
      cur = { line: n, raw: l, name: (l.split(",").pop() || "").trim() || "(sin nombre)", attrs };
    } else if (l.startsWith("#")) {
      if (cur && l.startsWith("#EXTGRP:")) cur.attrs["group-title"] ||= l.slice(8).trim();
      if (cur) cur.extra = (cur.extra || []).concat(l);
    } else if (cur) {
      cur.url = l; cur.urlOk = URL_OK.test(l);
      if (!cur.urlOk) out.issues.push(`Línea ${n}: "${cur.name}" tiene una URL no válida`);
      out.entries.push(cur); cur = null;
    } else out.issues.push(`Línea ${n}: URL sin línea #EXTINF encima`);
  });
  if (cur) out.issues.push(`Línea ${cur.line}: "${cur.name}" no tiene URL de emisión`);
  const seenU = new Map(), seenN = new Map();
  out.entries.forEach(e => { seenU.set(e.url, (seenU.get(e.url) || 0) + 1); seenN.set(e.name.toLowerCase(), (seenN.get(e.name.toLowerCase()) || 0) + 1); });
  out.dupUrls = [...seenU.values()].reduce((s, c) => s + c - 1, 0);
  out.dupNames = [...seenN.entries()].filter(([, c]) => c > 1).length;
  out.noTvgId = out.entries.filter(e => !e.attrs["tvg-id"]).length;
  out.noLogo = out.entries.filter(e => !e.attrs["tvg-logo"]).length;
  out.groups = out.entries.reduce((m, e) => { const g = e.attrs["group-title"] || "(sin grupo)"; m[g] = (m[g] || 0) + 1; return m; }, {});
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
  if (!text.trim()) { $("m3u-out").innerHTML = '<p class="muted">Primero pega una lista o abre un archivo.</p>'; return; }
  const p = parseM3U(text); lastClean = cleanM3U(p);
  const bad = p.entries.filter(e => !e.urlOk).length;
  const removed = p.entries.length - lastClean.split("\n").filter(l => l && !l.startsWith("#")).length;
  const groups = Object.entries(p.groups).sort((a, b) => b[1] - a[1]);
  $("m3u-out").innerHTML = `
    <div><p class="muted">Canales encontrados</p><p class="big">${p.entries.length.toLocaleString("es-ES")}</p></div>
    <dl class="kv">
      <dt>Cabecera #EXTM3U</dt><dd>${p.hasHeader ? "OK" : "Falta"}</dd>
      <dt>Enlace de la guía EPG</dt><dd>${p.epg ? "Encontrado" : "Falta"}</dd>
      <dt>Grupos</dt><dd>${groups.length}</dd>
      <dt>Emisiones duplicadas</dt><dd>${p.dupUrls}</dd>
      <dt>Nombres usados dos veces o más</dt><dd>${p.dupNames}</dd>
      <dt>URL no válidas</dt><dd>${bad}</dd>
      <dt>Falta ID de EPG (tvg-id)</dt><dd>${p.noTvgId}</dd>
      <dt>Falta logo</dt><dd>${p.noLogo}</dd>
    </dl>
    ${p.issues.length ? `<h3>Problemas (${p.issues.length})</h3><ul class="issues">${p.issues.slice(0, 200).map(i => `<li>${esc(i)}</li>`).join("")}</ul>` : '<div class="result low"><span class="pill">Limpia</span><p>No se encontraron líneas rotas.</p></div>'}
    <div class="tablewrap"><table><thead><tr><th>Grupo</th><th>Canales</th></tr></thead><tbody>${groups.slice(0, 15).map(([g, c]) => `<tr><td>${esc(g)}</td><td>${c}</td></tr>`).join("")}</tbody></table></div>
    <div class="copyrow"><button class="btn btn-solid btn-sm" type="button" id="m3u-copy">Copiar lista limpia</button><span class="muted" id="m3u-copied">${removed} entrada${removed === 1 ? "" : "s"} eliminada${removed === 1 ? "" : "s"} (duplicados y URL no válidas).</span></div>
    <p class="note">Esto revisa la estructura del archivo. No comprueba si cada emisión está en línea.</p>`;
}
$("m3u-run").addEventListener("click", runM3U);
$("m3u-sample").addEventListener("click", () => { $("m3u-text").value = SAMPLE; runM3U(); });
$("m3u-file").addEventListener("change", e => { const f = e.target.files[0]; if (!f) return; const r = new FileReader(); r.onload = () => { $("m3u-text").value = r.result; runM3U(); }; r.readAsText(f); });
$("m3u-out").addEventListener("click", async e => {
  if (e.target.id !== "m3u-copy") return;
  try { await navigator.clipboard.writeText(lastClean); $("m3u-copied").textContent = "Copiado. Pégalo en un archivo .m3u nuevo."; }
  catch { $("m3u-text").value = lastClean; $("m3u-text").select(); $("m3u-copied").textContent = "Tu navegador bloqueó la copia: la lista limpia está seleccionada en el cuadro, pulsa Ctrl+C."; }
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
  if (!m.ok) { $("mac-out").innerHTML = `<div class="result high"><span class="pill">No válida</span><p>Una dirección MAC tiene 12 caracteres (0 a 9, A a F). Has escrito ${m.len}.</p></div>`; return; }
  const warn = m.zero ? ["high", "No válida", "Todo ceros no es una dirección real de dispositivo."]
    : m.multicast ? ["high", "No es una dirección de dispositivo", "Es una dirección de grupo (multicast). Comprueba que la copiaste bien."]
    : m.local ? ["med", "Dirección aleatoria", "Parece una dirección generada al azar, habitual en móviles con la privacidad Wi-Fi activada. Usa la MAC que muestra la app de reproducción."]
    : ["low", "Todo correcto", "Formato válido para un dispositivo."];
  $("mac-out").innerHTML = `<div class="result ${warn[0]}"><span class="pill">${warn[1]}</span><p>${warn[2]}</p></div>` +
    [["Estándar", m.colon], ["Con guiones", m.dash], ["Sin separadores", m.plain]].map(([l, v]) => `<div class="fmt"><span class="muted">${l}</span><code>${v}</code><button class="btn btn-sm" type="button" data-copy="${v}">Copiar</button></div>`).join("");
}
$("mac-in").addEventListener("input", runMac);
$("mac-out").addEventListener("click", async e => {
  const v = e.target.dataset.copy; if (!v) return;
  try { await navigator.clipboard.writeText(v); e.target.textContent = "Copiado"; } catch { e.target.textContent = "Selecciónala"; }
  setTimeout(() => { e.target.textContent = "Copiar"; }, 1500);
});


runMac();
}
if (document.getElementById("match-times")) {
/* ---------- 5. match times ---------- */
const LEAGUES = [
  ["Botola Pro (Marruecos)", "Africa/Casablanca"], ["Premier League (Inglaterra)", "Europe/London"], ["LaLiga (España)", "Europe/Madrid"],
  ["Serie A (Italia)", "Europe/Rome"], ["Bundesliga (Alemania)", "Europe/Berlin"], ["Ligue 1 (Francia)", "Europe/Paris"],
  ["UEFA Champions League (hora central europea)", "Europe/Paris"], ["Liga Profesional Saudí", "Asia/Riyadh"], ["Liga egipcia", "Africa/Cairo"],
  ["Süper Lig (Turquía)", "Europe/Istanbul"], ["MLS (hora del este de EE. UU.)", "America/New_York"], ["Liga Portugal", "Europe/Lisbon"]
];
const CITIES = [["Casablanca", "Africa/Casablanca"], ["París", "Europe/Paris"], ["Londres", "Europe/London"], ["Dubái", "Asia/Dubai"], ["Riad", "Asia/Riyadh"], ["El Cairo", "Africa/Cairo"], ["Nueva York", "America/New_York"], ["Montreal", "America/Toronto"]];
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
const showIn = (utc, tz, opt) => new Intl.DateTimeFormat("es-ES", { timeZone: tz, ...opt }).format(utc);
const ymd = (utc, tz) => new Intl.DateTimeFormat("en-CA", { timeZone: tz }).format(utc);
function runMt() {
  const tzL = $("mt-league").value, mine = $("mt-mine").value, date = $("mt-date").value, time = $("mt-time").value;
  if (!date || !time) return;
  const utc = wallToUtc(date, time, tzL);
  $("mt-big").textContent = showIn(utc, mine, { hour: "2-digit", minute: "2-digit" });
  $("mt-day").textContent = showIn(utc, mine, { weekday: "long", day: "numeric", month: "long" }) + (ymd(utc, mine) !== date ? " (día distinto a la fecha de la liga)" : "");
  $("mt-table").innerHTML = CITIES.map(([c, tz]) => `<tr><td>${c}</td><td>${showIn(utc, tz, { weekday: "short", hour: "2-digit", minute: "2-digit" })}</td></tr>`).join("");
}
$("mt-league").innerHTML = LEAGUES.map(([n, tz], i) => `<option value="${tz}" ${i === 0 ? "selected" : ""}>${n}</option>`).join("");
const myTz = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
const zoneList = [...new Set([myTz, ...CITIES.map(c => c[1]), ...LEAGUES.map(l => l[1])])];
$("mt-mine").innerHTML = zoneList.map(z => `<option value="${z}">${z.replace(/_/g, " ")}${z === myTz ? " (detectada)" : ""}</option>`).join("");
$("mt-date").value = new Date().toLocaleDateString("en-CA");
$("mt-form").addEventListener("input", runMt);


runMt();
}
if (document.getElementById("device")) {
/* ---------- 6. device ---------- */
// To earn affiliate revenue, add your own links in the "link" fields below.
function pickDevice(tv, prio, budget) {
  const tvApp = { t: "Usa la app de tu TV", d: "Sin hardware extra. Instala el reproductor desde la tienda de apps de tu TV y conecta la TV por cable si puedes.", link: "" };
  const stick = { t: "Un stick de streaming 4K", d: "Barato, se conecta por HDMI y funciona en cualquier TV. Añade un adaptador Ethernet para el deporte en directo.", link: "" };
  const box = { t: "Una box Android TV / Google TV con Ethernet", d: "La opción más estable para deporte en directo y 4K: más memoria, mejor refrigeración y conexión por cable.", link: "" };
  const phone = { t: "Tu móvil o tablet", d: "Mira en cualquier sitio y envía la imagen a la TV cuando estés en casa.", link: "" };
  const laptop = { t: "Un portátil con un cable HDMI", d: "Coste cero si ya tienes ambos. Bien para empezar, menos cómodo a diario.", link: "" };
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
  const a = x => x.link ? ` <a href="${x.link}" target="_blank" rel="noopener sponsored">Ver opciones</a>` : "";
  $("dv-out").innerHTML = `<p class="muted">Nuestra elección</p><div class="result low"><h3>${main.t}</h3><p>${main.d}${a(main)}</p></div>
    <p class="muted">También buena opción</p><div class="result"><h3>${alt.t}</h3><p>${alt.d}${a(alt)}</p></div>`;
}
$("dv-form").addEventListener("input", runDv);


runDv();
}
if (document.getElementById("ping")) {
/* ---------- 7. ping ---------- */
function pingStats(t, lost, n) {
  const avg = t.reduce((a, b) => a + b, 0) / t.length;
  const jit = t.slice(1).reduce((a, x, i) => a + Math.abs(x - t[i]), 0) / Math.max(1, t.length - 1);
  return { avg, min: Math.min(...t), jit, loss: lost / n * 100 };
}
async function probe(i) {
  const ctl = new AbortController(), to = setTimeout(() => ctl.abort(), 2000), t0 = performance.now();
  try { await fetch(`/robots.txt?p=${Date.now()}-${i}`, { cache: "no-store", signal: ctl.signal }); return performance.now() - t0; }
  catch { return null; } finally { clearTimeout(to); }
}
$("png-go").addEventListener("click", async () => {
  const btn = $("png-go"), N = 40, times = [];
  let lost = 0;
  btn.disabled = true; $("png-kv").innerHTML = ""; $("png-out").innerHTML = "";
  await probe(-1);   // warm up the connection, not counted
  for (let i = 0; i < N; i++) {
    const t = await probe(i);
    t === null ? lost++ : times.push(t);
    $("png-big").textContent = `${i + 1} / ${N}`;
  }
  btn.disabled = false;
  if (!times.length) { $("png-big").textContent = "-"; $("png-out").innerHTML = `<div class="result high"><span class="pill">Sin respuesta</span><p>Todas las peticiones han fallado. Comprueba que tienes conexión y vuelve a intentarlo.</p></div>`; return; }
  const r = pingStats(times, lost, N);
  $("png-big").textContent = `${fmt(r.avg, 0)} ms`;
  $("png-kv").innerHTML = [["Mejor ping", `${fmt(r.min, 0)} ms`], ["Jitter", `${fmt(r.jit, 0)} ms`], ["Peticiones fallidas", `${fmt(r.loss, 1)} %`]].map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
  const v = r.avg < 60 && r.jit < 15 && r.loss === 0 ? ["low", "Excelente", "Rápido y estable. La TV en directo, las videollamadas y los juegos en línea deberían ir fluidos."]
    : r.avg < 120 && r.jit < 30 && r.loss < 2 ? ["med", "OK", "Bien para streaming. Los juegos en línea rápidos pueden ir con algo de retraso. Ethernet o el Wi-Fi de 5 GHz suelen ayudar."]
    : ["high", "Inestable", "Retraso alto o irregular, o peticiones perdidas. Espera cortes en directo. Reinicia el router, acércate a él o usa un cable, y vuelve a probar."];
  $("png-out").innerHTML = `<div class="result ${v[0]}"><span class="pill">${v[1]}</span><p>${v[2]}</p></div>`;
});



}
if (document.getElementById("screen")) {
/* ---------- 8. screen ---------- */
const SCR_BG = ["#000", "#fff", "#f00", "#0f0", "#00f", "#808080", "linear-gradient(90deg,#000,#fff)", "repeating-linear-gradient(0deg,#fff 0 1px,#000 1px 2px)"];
let scrI = 0;
function scrExit() { $("scr-full").hidden = true; if (document.fullscreenElement) document.exitFullscreen(); }
function scrShow(i) { if (i >= SCR_BG.length) return scrExit(); scrI = Math.max(0, i); $("scr-full").style.background = SCR_BG[scrI]; }
function measureHz() {
  let n = 0, t0 = null;
  const tick = t => { if (t0 === null) t0 = t; else n++; if (t - t0 < 1000) requestAnimationFrame(tick); else $("scr-hz").textContent = `${Math.round(n * 1000 / (t - t0))} Hz`; };
  requestAnimationFrame(tick);
}
function runScr() {
  const dpr = window.devicePixelRatio || 1;
  $("scr-res").textContent = `${Math.round(screen.width * dpr)} × ${Math.round(screen.height * dpr)}`;
  $("scr-kv").innerHTML = [["Tamaño de pantalla en píxeles CSS", `${screen.width} × ${screen.height}`], ["Relación de píxeles", fmt(dpr, 2)], ["Ventana del navegador", `${innerWidth} × ${innerHeight}`],
    ["HDR", matchMedia("(dynamic-range: high)").matches ? "Compatible" : "No detectado"], ["Color amplio (P3)", matchMedia("(color-gamut: p3)").matches ? "Compatible" : "No detectado"]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
  measureHz();
}
$("scr-go").addEventListener("click", () => { const el = $("scr-full"); scrShow(0); el.hidden = false; el.focus(); if (el.requestFullscreen) el.requestFullscreen().catch(() => {}); });
$("scr-full").addEventListener("click", () => scrShow(scrI + 1));
$("scr-full").addEventListener("keydown", e => { e.preventDefault(); if (e.key === "Escape") scrExit(); else scrShow(e.key === "ArrowLeft" ? scrI - 1 : scrI + 1); });
document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) $("scr-full").hidden = true; });


runScr();
}
if (document.getElementById("aspect")) {
/* ---------- 9. aspect ratio ---------- */
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const ratio = (w, h) => { const g = gcd(w, h); return [w / g, h / g]; };
const AR_NAMES = { "16:9": "Panorámico (HD, 4K, casi todas las TV)", "4:3": "TV clásica", "8:5": "Monitor 16:10", "64:27": "Ultrapanorámico (vendido como 21:9)", "43:18": "Ultrapanorámico (vendido como 21:9)", "9:16": "Vídeo vertical", "1:1": "Cuadrado", "3:2": "Foto, portátil" };
function runAr() {
  const w = Math.round(+$("ar-w").value), h = Math.round(+$("ar-h").value), nw = +$("ar-nw").value;
  if (!(w > 0 && h > 0)) { $("ar-big").textContent = "-"; $("ar-kv").innerHTML = ""; return; }
  const [a, b] = ratio(w, h);
  $("ar-big").textContent = `${a}:${b}`;
  $("ar-kv").innerHTML = [["Decimal", `${fmt(w / h, 3)}:1`], ["Nombre habitual", AR_NAMES[`${a}:${b}`] || "Relación personalizada"], ["Alto para el nuevo ancho", nw > 0 ? `${fmt(nw * h / w, 0)} px` : "-"]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
}
$("ar-form").addEventListener("input", runAr);
$("ar-presets").addEventListener("click", e => { const wh = e.target.dataset.wh; if (!wh) return; [$("ar-w").value, $("ar-h").value] = wh.split("x"); runAr(); });


runAr();
}
if (document.getElementById("mbps")) {
/* ---------- 10. Mbps ---------- */
const UNIT_MBPS = { kbps: 0.001, Mbps: 1, Gbps: 1000, "MB/s": 8, "GB/s": 8000 };
const SIZE_MB = { MB: 1, GB: 1000, TB: 1e6 };
const dlSeconds = (sizeMB, mbps) => sizeMB * 8 / mbps;
const dur = sec => { const s = Math.round(sec); return s < 60 ? `${s} s` : s < 3600 ? `${Math.floor(s / 60)} min ${s % 60} s` : `${Math.floor(s / 3600)} h ${Math.floor(s % 3600 / 60)} min`; };
function runMb() {
  const mbps = +$("mb-v").value * UNIT_MBPS[$("mb-u").value];
  if (!(mbps > 0)) { $("mb-big").textContent = "-"; $("mb-kv").innerHTML = ""; $("mb-time").textContent = "-"; return; }
  $("mb-big").textContent = `${fmt(mbps / 8, 2)} MB/s`;
  $("mb-kv").innerHTML = Object.keys(UNIT_MBPS).map(u => `<span>${u}</span><b>${fmt(mbps / UNIT_MBPS[u], 3)}</b>`).join("");
  const size = +$("mb-size").value * SIZE_MB[$("mb-su").value];
  $("mb-time").textContent = size > 0 ? dur(dlSeconds(size, mbps)) : "-";
}
$("mb-form").addEventListener("input", runMb);


runMb();
}
if (document.getElementById("tv")) {
/* ---------- 11. TV size ---------- */
const TV_W = 16 / Math.hypot(16, 9), TV_H = 9 / Math.hypot(16, 9);
const K40 = 2 * Math.tan(20 * Math.PI / 180), K30 = 2 * Math.tan(15 * Math.PI / 180);   // THX 40°, SMPTE 30°
const distRange = inch => [inch * TV_W / K40, inch * TV_W / K30];                  // inches
const sizeRange = dist => [dist * K30 / TV_W, dist * K40 / TV_W];                  // inches
let tvUnit = "cm";
function runTv() {
  const k = tvUnit === "cm" ? 2.54 : 1, u = tvUnit === "cm" ? "cm" : "in";
  const size = +$("tv-size").value, dist = +$("tv-dist").value / k, eye = +$("tv-eye").value / k;
  const L = n => `${fmt(n * k, 0)} ${u}`;
  if (dist > 0) { const [a, b] = sizeRange(dist); $("tv-big").textContent = `${Math.round(a)} a ${Math.round(b)} in`; } else $("tv-big").textContent = "-";
  const rows = [];
  if (size > 0) { const [d1, d2] = distRange(size); rows.push(["Distancia ideal para esta TV", `${L(d1)} a ${L(d2)}`], ["Ancho × alto de la pantalla", `${L(size * TV_W)} × ${L(size * TV_H)}`]); }
  if (size > 0 && eye > 0) rows.push(["Centro de la pantalla a", L(eye)], ["Borde inferior a", L(eye - size * TV_H / 2)], ["Borde superior a", L(eye + size * TV_H / 2)]);
  $("tv-kv").innerHTML = rows.map(([k2, v]) => `<span>${k2}</span><b>${v}</b>`).join("");
}
$("tv-form").addEventListener("input", e => {
  if (e.target.id === "tv-unit") {
    const r = e.target.value === "cm" ? 2.54 : 1 / 2.54;
    for (const id of ["tv-dist", "tv-eye"]) $(id).value = Math.round(+$(id).value * r);
    tvUnit = e.target.value;
  }
  runTv();
});


runTv();
}
if (document.getElementById("resolution")) {
/* ---------- 12. resolution ---------- */
const RES_NAMES = [[7680, "8K UHD"], [3840, "4K UHD"], [2560, "QHD (1440p)"], [1920, "Full HD (1080p)"], [1280, "HD (720p)"]];
const resName = w => (RES_NAMES.find(([min]) => w >= min) || [0, "Por debajo de HD"])[1];
function runRes() {
  const dpr = window.devicePixelRatio || 1, w = Math.round(screen.width * dpr), h = Math.round(screen.height * dpr);
  $("res-big").textContent = `${Math.max(w, h)} × ${Math.min(w, h)}`;
  $("res-name").textContent = resName(Math.max(w, h));
  $("res-kv").innerHTML = [["Tamaño de pantalla en píxeles CSS", `${screen.width} × ${screen.height}`], ["Relación de píxeles", fmt(dpr, 2)], ["Ventana del navegador", `${innerWidth} × ${innerHeight}`], ["Profundidad de color", `${screen.colorDepth} bit`]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
}
addEventListener("resize", runRes);


runRes();
}
if (document.getElementById("bitrate")) {
/* ---------- 13. bitrate ---------- */
const BR_BASE = { 720: 5, 1080: 8, 1440: 12, 2160: 20 };   // Mbps at 30 fps, typical streaming
const brMbps = (res, fps) => BR_BASE[res] * (fps == 60 ? 1.5 : 1);
function runBr() {
  const f = $("br-form"), mbps = brMbps(radio(f, "br-res"), radio(f, "br-fps")), min = +$("br-min").value;
  $("br-big").textContent = `${fmt(mbps, 1)} Mbps`;
  $("br-kv").innerHTML = [["Datos por hora", `${fmt(gbPerHour(mbps), 1)} GB`], ["Datos para tu tiempo de visionado", min > 0 ? `${fmt(gbPerHour(mbps) * min / 60, 1)} GB` : "-"], ["Velocidad de internet recomendada", `${fmt(mbps * HEADROOM, 0)} Mbps`]]
    .map(([k, v]) => `<span>${k}</span><b>${v}</b>`).join("");
}
$("br-form").addEventListener("input", runBr);


runBr();
}
if (document.getElementById("m3u-editor")) {
/* ---------- 14. M3U editor ---------- */
let meHead = "#EXTM3U", meList = [];
function meSplit(extinf) {
  const i = extinf.indexOf(",", extinf.lastIndexOf('"') + 1);
  const attrs = i < 0 ? extinf : extinf.slice(0, i), name = i < 0 ? "" : extinf.slice(i + 1).trim();
  return { attrs, name, group: (attrs.match(/group-title="([^"]*)"/) || [])[1] || "" };
}
function meParse(text) {
  const lines = text.replace(/\r/g, "").split("\n").map(l => l.trim()).filter(Boolean), out = [];
  let head = "#EXTM3U", cur = null;
  for (const l of lines) {
    if (/^#EXTM3U/i.test(l)) head = l;
    else if (/^#EXTINF/i.test(l)) cur = { ...meSplit(l), keep: true };
    else if (!l.startsWith("#")) { out.push({ ...(cur || { attrs: "#EXTINF:-1", name: l, group: "" }), keep: true, url: l }); cur = null; }
  }
  return { head, list: out };
}
function meLine(c) {
  const g = c.group.replace(/"/g, ""), attrs = /group-title="/.test(c.attrs) ? c.attrs.replace(/group-title="[^"]*"/, `group-title="${g}"`) : g ? `${c.attrs} group-title="${g}"` : c.attrs;
  return `${attrs},${c.name}\n${c.url}`;
}
const meExport = (head, list) => [head, ...list.filter(c => c.keep).map(meLine)].join("\n") + "\n";
{ const t = meParse('#EXTM3U x-tvg-url="e"\n#EXTINF:-1 tvg-id="a" group-title="News",BBC, One\nhttp://x/1\n#EXTINF:-1,Two\nhttp://x/2');
  t.list[1].group = "Kids";
}
function meRender() {
  const q = $("me-q").value.toLowerCase(), shown = meList.map((c, i) => [c, i]).filter(([c]) => !q || (c.name + " " + c.group).toLowerCase().includes(q));
  $("me-rows").innerHTML = shown.slice(0, 500).map(([c, i]) => `<tr><td><input type="checkbox" data-i="${i}" data-k="keep"${c.keep ? " checked" : ""} aria-label="Conservar ${esc(c.name)}"></td><td><input data-i="${i}" data-k="name" value="${esc(c.name)}" aria-label="Nombre del canal"></td><td><input data-i="${i}" data-k="group" value="${esc(c.group)}" aria-label="Grupo"></td></tr>`).join("");
  const kept = meList.filter(c => c.keep).length;
  $("me-count").textContent = meList.length ? `${meList.length} canales, ${kept} conservados${shown.length > 500 ? ", se muestran los 500 primeros, usa el filtro" : ""}.` : "";
}
function meLoad() { const p = meParse($("me-in").value); meHead = p.head; meList = p.list; meRender(); }
$("me-load").addEventListener("click", meLoad);
$("me-file").addEventListener("change", async e => { const file = e.target.files[0]; if (!file) return; $("me-in").value = await file.text(); meLoad(); });
$("me-q").addEventListener("input", meRender);
$("me-rows").addEventListener("input", e => { const { i, k } = e.target.dataset; if (i === undefined) return; meList[i][k] = k === "keep" ? e.target.checked : e.target.value; if (k === "keep") meRender(); });
$("me-sort").addEventListener("click", () => { meList.sort((a, b) => a.name.localeCompare(b.name)); meRender(); });
$("me-dupes").addEventListener("click", () => { const seen = new Set(); meList = meList.filter(c => !seen.has(c.url) && seen.add(c.url)); meRender(); });
$("me-save").addEventListener("click", () => {
  if (!meList.length) meLoad();
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([meExport(meHead, meList)], { type: "audio/x-mpegurl" }));
  a.download = "playlist-edited.m3u"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});



}
if (document.getElementById("avsync")) {
/* ---------- 15. AV sync ---------- */
let avCtx = null, avBase = 0, avNext = 0, avTimer = 0, avRaf = 0;
function avSchedule() {
  const off = +$("av-off").value / 1000;
  while (avNext < avCtx.currentTime + 1) {
    const t = avNext + off;
    if (t > avCtx.currentTime) {
      const o = avCtx.createOscillator(), g = avCtx.createGain();
      o.frequency.value = 1000; g.gain.value = 0.3; o.connect(g).connect(avCtx.destination); o.start(t); o.stop(t + 0.05);
    }
    avNext += 1;
  }
}
function avDraw() {
  const ts = avCtx.getOutputTimestamp ? avCtx.getOutputTimestamp().contextTime : avCtx.currentTime;   // time now reaching the speakers
  const ph = ts - avBase;
  $("av-flash").classList.toggle("on", ph >= 0 && ph % 1 < 0.08);
  avRaf = requestAnimationFrame(avDraw);
}
function avStop() { clearInterval(avTimer); cancelAnimationFrame(avRaf); $("av-flash").classList.remove("on"); if (avCtx) avCtx.suspend(); }
$("av-go").addEventListener("click", async () => {
  avStop();
  avCtx = avCtx || new AudioContext(); await avCtx.resume();
  avBase = avNext = avCtx.currentTime + 0.5;
  avSchedule(); avTimer = setInterval(avSchedule, 200); avRaf = requestAnimationFrame(avDraw);
});
$("av-stop").addEventListener("click", avStop);
function avAdvice(ms) {
  if (Math.abs(ms) <= 20) return ["low", "Sincronizado", "Sonido e imagen coinciden. No hace falta cambiar nada."];
  return ms > 0 ? ["med", `La imagen va ${ms} ms tarde`, `Añade unos ${ms} ms de retraso de audio (ajuste AV sync o lip sync) en tu barra de sonido, receptor o TV.`]
    : ["med", `El sonido va ${-ms} ms tarde`, `Reduce el retraso de audio unos ${-ms} ms, o activa la sincronía labial automática (suele estar en los ajustes de sonido de la TV o en las opciones HDMI eARC).`];
}
$("av-off").addEventListener("input", () => {
  const ms = +$("av-off").value, a = avAdvice(ms);
  $("av-val").textContent = `${ms > 0 ? "+" : ""}${ms} ms`;
  $("av-out").innerHTML = `<div class="result ${a[0]}"><span class="pill">${a[1]}</span><p>${a[2]}</p></div>`;
});



}
