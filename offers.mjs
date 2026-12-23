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
const PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg>';
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" class="arr"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
export const offersHtml = lang => {
  const [h, sub, go] = TEXT[lang];
  return `<aside class="offers"><span class="ico">${PLAY}</span><div class="txt"><h2>${esc(h)}</h2><p>${esc(sub)}</p></div><a class="go" href="${OFFER_URL}" rel="sponsored nofollow noopener">${esc(go)} ${ARROW}</a></aside>`
    + `<style>
.offers{position:relative;overflow:hidden;display:flex;flex-wrap:wrap;align-items:center;gap:18px 22px;margin-top:26px;padding:26px 28px;border-radius:20px;border:1px solid rgba(158,240,26,.45);background:radial-gradient(120% 140% at 0% 0%,rgba(158,240,26,.22),transparent 55%),linear-gradient(135deg,#17210d,#0b0f07 70%);box-shadow:0 0 0 1px rgba(158,240,26,.08),0 18px 50px -18px rgba(158,240,26,.45)}
.offers::after{content:"";position:absolute;inset:-40% auto auto 60%;width:320px;height:320px;border-radius:50%;background:radial-gradient(circle,rgba(158,240,26,.18),transparent 65%);pointer-events:none}
.offers .ico{position:relative;flex:none;display:grid;place-items:center;width:58px;height:58px;border-radius:50%;background:var(--accent);color:var(--accent-ink)}
.offers .ico svg{width:26px;height:26px;margin-left:3px}
.offers .ico::before{content:"";position:absolute;inset:0;border-radius:50%;border:2px solid var(--accent);animation:offers-ring 2.2s ease-out infinite}
.offers .txt{flex:1 1 260px;position:relative}
.offers h2{font:700 clamp(1.3rem,2.6vw,1.7rem)/1.2 var(--display);margin:0 0 6px;color:var(--fg)}
.offers p{margin:0;color:var(--muted);font-size:1rem}
.offers .go{position:relative;display:inline-flex;align-items:center;gap:10px;padding:15px 30px;border-radius:999px;background:var(--accent);color:var(--accent-ink);font:700 1.05rem var(--body);text-decoration:none;box-shadow:0 10px 28px -8px rgba(158,240,26,.7);transition:transform .2s,box-shadow .2s}
.offers .go:hover{transform:translateY(-2px);box-shadow:0 14px 34px -8px rgba(158,240,26,.9)}
.offers .go:focus-visible{outline:3px solid var(--fg);outline-offset:3px}
.offers .arr{width:20px;height:20px;transition:transform .2s}
.offers .go:hover .arr{transform:translateX(4px)}
[dir=rtl] .offers .arr{transform:scaleX(-1)}
[dir=rtl] .offers .go:hover .arr{transform:scaleX(-1) translateX(4px)}
@keyframes offers-ring{from{transform:scale(1);opacity:.8}to{transform:scale(1.7);opacity:0}}
@media (max-width:560px){.offers{padding:22px 20px;text-align:center;justify-content:center}.offers .go{width:100%;justify-content:center}}
@media (prefers-reduced-motion:reduce){.offers .ico::before{animation:none;opacity:0}.offers .go,.offers .arr{transition:none}}
</style>`;
};
console.assert(["en", "fr", "ar", "es", "de"].every(l => TEXT[l].length === 3), "offer text per language");
