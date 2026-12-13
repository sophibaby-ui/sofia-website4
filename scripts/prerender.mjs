// 建置後執行：為每個服務頁產生自己的 HTML（dist/<路徑>/index.html），
// 讓不執行 JavaScript 的搜尋引擎與 AI 爬蟲，也讀得到標題、介紹、價格與常見問答。
// 正常瀏覽時，React 載入後會用原本的畫面取代這些文字。
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { SITE, BRAND, CONTACT, PRICING, HOME, PAGES } from "../src/seo.js";

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const base = readFileSync("dist/index.html", "utf8");

const provider = {
  "@type": "Person",
  name: "Sofia",
  alternateName: "蘇菲",
  jobTitle: "情緒關係教練",
  url: SITE + "/",
  sameAs: [CONTACT.instagram, "https://www.threads.com/@sofia202219101"],
};

const ld = (obj) => `<script type="application/ld+json">${JSON.stringify(obj).replace(/</g, "\\u003c")}</script>`;

const faqsOf = (p) => (p.faqs || []).concat(p.extraFaqs || []);

const priceHtml = () =>
  `<h2>費用與進行方式</h2><ul>${PRICING.sessions.map(([t, v]) => `<li>${esc(t)}：${esc(v)}</li>`).join("")}` +
  `${PRICING.longTerm.map(([t, v]) => `<li>長期陪伴 ${esc(t)}：${esc(v)}</li>`).join("")}</ul>` +
  `<p>主要透過線上視訊進行，也可以另外預約台北市的諮詢空間。${esc(PRICING.note)}</p>`;

const contactHtml = () =>
  `<h2>聯絡 Sofia</h2><p><a href="/apply">預約一對一對談</a>　<a href="${CONTACT.lineUrl}">LINE 官方帳號 ${esc(CONTACT.line)}</a>　<a href="${CONTACT.instagram}">Instagram</a>　<a href="/2027">2027 年度好運頻率計畫</a></p>` +
  `<p><a href="/">首頁</a>　<a href="/start">有心事想聊聊</a>　<a href="/num">彩虹生命靈數</a>　<a href="/frequency">TimeWaver 頻率調和</a></p>`;

function pageHtml(path, p) {
  const faqs = faqsOf(p);
  const body =
    `<main style="max-width:720px;margin:0 auto;padding:120px 24px;font-family:'Noto Sans TC',sans-serif;color:#2C2825;background:#F7F2EA;line-height:1.9">` +
    `<p>${esc(BRAND)}｜${esc(p.kicker)}</p><h1>${esc(p.h1)}</h1>` +
    p.intro.map((t) => `<p>${esc(t)}</p>`).join("") +
    (p.suits ? `<h2>適合這樣的你</h2><ul>${p.suits.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : "") +
    (path === "/2027" ? "" : priceHtml()) +
    (faqs.length ? `<h2>常見問答</h2>${faqs.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}` : "") +
    contactHtml() +
    `</main>`;

  const url = SITE + path;
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: p.serviceName,
    provider,
    url,
    description: p.description,
    areaServed: "TW",
  };
  const faqLd = faqs.length && {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };

  let html = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(p.title)}</title>`)
    .replace(/(<meta name="description" content=")[^"]*(")/, `$1${esc(p.description)}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(p.title)}$2`)
    .replace(/(<meta property="og:description" content=")[^"]*(")/, `$1${esc(p.description)}$2`)
    .replace("</head>", `    <link rel="canonical" href="${url}" />\n    <meta property="og:url" content="${url}" />\n    ${ld(service)}\n    ${faqLd ? ld(faqLd) : ""}\n  </head>`)
    .replace(/<div id="root">[\s\S]*?<\/main>\s*<\/div>/, `<div id="root">${body}</div>`);
  if (!html.includes(p.h1.slice(0, 6))) throw new Error("fallback not injected for " + path);
  return html;
}

for (const [path, p] of Object.entries(PAGES)) {
  const dir = "dist" + path;
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + "/index.html", pageHtml(path, p));
  console.log("prerendered", path);
}

// 首頁：補上 Sofia 本人的結構化資料
const home = base.replace(
  "</head>",
  `    ${ld({ "@context": "https://schema.org", "@type": "ProfessionalService", name: BRAND, url: SITE + "/", description: HOME.description, areaServed: "TW", founder: provider, sameAs: provider.sameAs })}\n  </head>`
);
writeFileSync("dist/index.html", home);
console.log("home json-ld added");
