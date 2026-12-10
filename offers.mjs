// Call to action shown under every tool and guide, per language.
export const OFFER_URL = "https://iptvplayermax.com/";

const TEXT = {
  en: ["Ready to watch?", "Everything you need to stream on your TV, phone or computer.", "Get started"],
  fr: ["Prêt à regarder ?", "Tout ce qu’il faut pour regarder sur votre TV, téléphone ou ordinateur.", "Commencer"],
  ar: ["جاهز للمشاهدة؟", "كل ما تحتاجه للمشاهدة على التلفاز أو الهاتف أو الحاسوب.", "ابدأ الآن"],
  es: ["¿Listo para ver?", "Todo lo que necesitas para ver en tu TV, móvil u ordenador.", "Empezar"],
  de: ["Bereit zum Schauen?", "Alles, was du zum Streamen auf TV, Handy oder Computer brauchst.", "Jetzt starten"],
};

const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");
export const offersHtml = lang => {
  const [h, sub, go] = TEXT[lang];
  return `<aside class="cta offers"><div><h2>${esc(h)}</h2><p class="muted">${esc(sub)}</p></div><a class="btn btn-solid btn-sm" href="${OFFER_URL}" rel="noopener">${esc(go)}</a></aside>`
    + `<style>.offers{margin-top:22px}.offers h2{font-size:1.1rem;margin:0 0 4px}.offers p{margin:0}</style>`;
};
console.assert(["en", "fr", "ar", "es", "de"].every(l => TEXT[l].length === 3), "offer text per language");
