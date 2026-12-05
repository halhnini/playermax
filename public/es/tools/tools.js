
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
