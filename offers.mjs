// Licensed live-TV services shown under every tool, per language.
// Replace each `url` with your affiliate tracking link once the program accepts you.
export const OFFERS = {
  en: [
    { name: "Sling TV", note: "Live TV channels, no contract", url: "https://www.sling.com/" },
    { name: "Fubo", note: "Live TV built around sports", url: "https://www.fubo.tv/" },
    { name: "Philo", note: "Low-cost live TV for entertainment", url: "https://www.philo.com/" },
  ],
  fr: [
    { name: "Molotov", note: "La TV en direct sur tous vos écrans", url: "https://www.molotov.tv/" },
    { name: "myCANAL", note: "CANAL+, sport, cinéma et séries", url: "https://www.canalplus.com/" },
    { name: "DAZN", note: "Sport en direct : foot, boxe, NBA", url: "https://www.dazn.com/fr-FR/" },
  ],
  ar: [
    { name: "TOD", note: "بث beIN SPORTS الرسمي", url: "https://www.tod.tv/" },
    { name: "Shahid", note: "مسلسلات وقنوات MBC مباشرة", url: "https://shahid.mbc.net/" },
    { name: "OSN+", note: "أفلام ومسلسلات حصرية", url: "https://osnplus.com/" },
  ],
  es: [
    { name: "Movistar Plus+", note: "Fútbol, series y canales en directo", url: "https://www.movistarplus.es/" },
    { name: "DAZN", note: "LaLiga, F1 y MotoGP en directo", url: "https://www.dazn.com/es-ES/" },
    { name: "Pluto TV", note: "Canales en directo gratis y legales", url: "https://pluto.tv/es" },
  ],
  de: [
    { name: "Zattoo", note: "Über 100 Sender live streamen", url: "https://zattoo.com/de" },
    { name: "waipu.tv", note: "Live-TV auf allen Geräten", url: "https://www.waipu.tv/" },
    { name: "DAZN", note: "Bundesliga, Champions League und mehr", url: "https://www.dazn.com/de-DE/" },
  ],
};

const TEXT = {
  en: ["Watch live TV legally", "Licensed services that hold the rights to their channels.", "Affiliate links: we may earn a commission at no extra cost to you.", "Try"],
  fr: ["Regarder la TV en direct légalement", "Des services officiels qui détiennent les droits de leurs chaînes.", "Liens affiliés : nous pouvons toucher une commission, sans surcoût pour vous.", "Essayer"],
  ar: ["شاهد التلفاز المباشر بشكل قانوني", "خدمات مرخّصة تملك حقوق بث قنواتها.", "روابط تابعة: قد نحصل على عمولة دون أي تكلفة إضافية عليك.", "جرّب"],
  es: ["Ver TV en directo de forma legal", "Servicios oficiales con los derechos de sus canales.", "Enlaces de afiliado: podemos ganar una comisión sin coste extra para ti.", "Probar"],
  de: ["Live-TV legal schauen", "Lizenzierte Dienste mit den Rechten an ihren Sendern.", "Affiliate-Links: Wir erhalten eventuell eine Provision, ohne Mehrkosten für dich.", "Testen"],
};

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export const offersHtml = lang => {
  const [h, sub, disc, go] = TEXT[lang];
  return `<aside class="offers" aria-label="${esc(h)}"><h2>${esc(h)}</h2><p class="muted">${esc(sub)}</p><ul>${OFFERS[lang].map(o =>
    `<li><b>${esc(o.name)}</b><span>${esc(o.note)}</span><a class="btn btn-solid btn-sm" href="${esc(o.url)}" rel="sponsored nofollow noopener" target="_blank">${esc(go)} ${esc(o.name)}</a></li>`).join("")}</ul><p class="disc">${esc(disc)}</p></aside>`
    + `<style>.offers{margin-top:22px;padding:18px;border:1px solid var(--line);border-radius:14px}.offers h2{font-size:1.1rem;margin:0 0 4px}.offers ul{list-style:none;padding:0;margin:12px 0 0;display:grid;gap:10px;grid-template-columns:repeat(auto-fit,minmax(210px,1fr))}.offers li{display:flex;flex-direction:column;gap:6px;padding:12px;border:1px solid var(--line);border-radius:10px}.offers li span{opacity:.8;font-size:.9rem;flex:1}.offers .disc{font-size:.8rem;opacity:.7;margin:10px 0 0}</style>`;
};
console.assert(Object.keys(OFFERS).every(l => TEXT[l] && OFFERS[l].length === 3), "offers per language");
