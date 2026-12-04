import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";
import "./frequency2027.css";

/* ─── 2027 年度好運頻率計畫（/2027）──────────────────────────────
   價格、加購與優惠集中在這裡。正式公開前：PREVIEW 改為 false。          */
const PREVIEW = false;
const LINE_ID = "@567avtfh";
const ADDON_PRICE = 1360;            // 年度中加入一個主題（與自選單價相同）
const SESSION_DISCOUNT = "9 折";     // 開始後一年內的個人會談
const UNIT_PRICE = 1360;             // 自選方案每個頻率
const PLANS = [
  { id: "focus", min: 2, max: 2, name: "年度聚焦",   price: 3000,  short: "2 個頻率",  desc: "把心力放在最重要的兩件事。" },
  { id: "flex",  min: 3, max: 7, name: "年度自選",   unit: UNIT_PRICE, short: "3～7 個自選", desc: "工作、關係與生活，挑出今年真正重要的。", featured: true },
  { id: "all",   min: 8, max: 8, name: "年度全方位", price: 10000, short: "8 個全選",  desc: "一次照顧生活的每一個面向。" },
];
const planPrice = (p, n) => p.unit ? p.unit * n : p.price;
/* 藍新金流快速收款連結：依頻率數量對應固定金額 */
const PAY_LINKS = {
  2: "https://core.newebpay.com/EPG/FFI1120425002/tseZ7E",
  3: "https://core.newebpay.com/EPG/FFI1120425002/9SJNbm",
  4: "https://core.newebpay.com/EPG/FFI1120425002/s87QCs",
  5: "https://core.newebpay.com/EPG/FFI1120425002/6JMPh9",
  6: "https://core.newebpay.com/EPG/FFI1120425002/5Gl80f",
  7: "https://core.newebpay.com/EPG/FFI1120425002/XkPYTZ",
  8: "https://core.newebpay.com/EPG/FFI1120425002/YQTeE4",
};
const LINE_ADD_URL = "https://line.me/R/ti/p/%40567avtfh";
const ADDON_LINK = "https://core.newebpay.com/EPG/FFI1120425002/LS9ifT";
const THEMES = [
  { t: "財富穩進頻率", en: "Wealth", img: "t-wealth", icon: "💰",
    x: "讓金錢流動得更有方向，也讓付出得到合適的回報。",
    who: ["更清楚自己的金錢流向，月底打開帳戶時多一份踏實。", "在收入起伏中，練習穩穩地安排與規劃。", "自在地為自己的專業開價，相信自己值得合適的報酬。"],
    focus: ["我清楚掌握自己的收入、支出與資源。", "我願意接受機會、報酬與他人的肯定。", "我把金錢投入真正重要且有價值的地方。", "我逐步建立穩定、安心且有餘裕的財務狀態。"] },
  { t: "事業躍升頻率", en: "Career", img: "t-career", icon: "🚀",
    x: "找準方向，把能力轉化成看得見的成果。",
    who: ["讓這一年的努力，累積成看得見的成果。", "讓專業被更多對的人看見，更有自信地把握眼前的機會。", "轉職、創業或經營品牌時，清楚知道下一步該往哪裡走。"],
    focus: ["我清楚知道今年最值得投入的事業方向。", "我讓自己的專業被更多合適的人看見。", "我把想法轉化為可以執行的行動。", "我在工作中持續累積成果、影響力與選擇權。"] },
  { t: "健康活力頻率", en: "Vitality", img: "t-health", icon: "🌿",
    x: "把照顧身體放回生活的中心，陪自己走更長遠的路。",
    who: ["更願意留意身體的訊息，把休息好好放進生活裡。", "把照顧自己排進行程，不再總是把身體擺在最後。", "找到適合自己的運動與飲食節奏，忙碌時也能慢慢持續。"],
    focus: ["我願意留意身體發出的訊息，及時休息與尋求合適的照護。", "我的睡眠、飲食與活動逐漸形成穩定的健康節奏。", "我找到適合自己的運動與恢復體力方式。", "我把健康放進生活安排裡，讓身體支持我完成想做的事。"] },
  { t: "內在安穩頻率", en: "Inner Calm", img: "t-inner", icon: "🕊️",
    x: "情緒來的時候，依然能夠陪自己走回穩定。",
    who: ["聽到一句話時，能先停下來，給自己一點空間。", "情緒來的時候，學著溫柔地陪伴自己。", "更清楚自己的感受，少一點被別人的眼光左右。"],
    focus: ["我能辨認自己此刻真正的感受與需要。", "我願意給情緒一個被理解和整理的位置。", "面對突發狀況時，我能先安頓自己再回應。", "我逐漸建立屬於自己的內在安全感。"] },
  { t: "價值綻放頻率", en: "Self-worth", img: "t-value", icon: "✨",
    x: "看見自己的能力，也讓世界看見你的價值。",
    who: ["知道自己是值得擁有幸運與幸福的。", "在工作和關係裡勇敢說出想法，自在地做自己。", "相信現在的自己已經足夠好，勇敢踏出每一步。"],
    focus: ["我看得見自己的能力、特質與累積。", "我願意接住他人的欣賞與肯定。", "我能清楚表達自己的想法、需求與價值。", "我相信自己值得擁有更適合的機會與生活。"] },
  { t: "貴人協作頻率", en: "Allies", img: "t-connection", icon: "🤝",
    x: "遇見合適的人，讓彼此的資源與能力相互成就。",
    who: ["需要幫忙時能自在開口，身邊有人願意接住你。", "遇見理念相近、真心願意互相成就的夥伴。", "順利走進新的圈子與市場，找到通往機會的那扇門。"],
    focus: ["我清楚表達自己正在做什麼，以及需要什麼協助。", "我與理念相近、值得信任的人建立連結。", "我能辨認真正適合自己的合作機會。", "我的專業與資源，在良好的合作中持續擴展。"] },
  { t: "關係共好頻率", en: "Relationships", img: "t-relationship", icon: "💞",
    x: "讓在乎彼此的人，重新聽懂對方真正想說的話。",
    who: ["和在乎的人好好說話，讓溝通不再變成爭吵。", "和伴侶、家人重新靠近，說出口的話能被聽見。", "在關係裡被理解、被珍惜，付出與接受都剛剛好。"],
    focus: ["我看見自己在關係中的感受、期待與反應。", "我能溫和而清楚地說出自己的需要。", "我願意聆聽對方，也尊重彼此的不同。", "我與重要的人建立真誠、穩定且有空間的連結。"] },
  { t: "熱情重啟頻率", en: "Passion", img: "t-passion", icon: "🔥",
    x: "找回想做一件事的期待，也找回願意持續投入的熱誠。",
    who: ["清楚知道自己為了什麼而努力，每天都過得有意義。", "重新找回讓自己眼睛發亮的事，並且持續投入。", "告別停滯的狀態，從一個小小的行動開始改變。"],
    focus: ["我重新留意哪些事情會喚起我的好奇與期待。", "我願意為真正喜歡的事，踏出一個小小的行動。", "我在日常裡保留讓自己感到有活力的時間。", "我把短暫的熱情，培養成能夠長久投入的熱誠。"] },
];
const money = n => "NT$" + Number(n).toLocaleString("en-US");
const track = (name, params) => { try { if (window.gtag) window.gtag("event", name, params || {}); } catch (_) {} };

function useFade27() {
  useEffect(() => {
    const els = document.querySelectorAll(".f27 .fi");
    const ob = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) e.target.classList.add("v"); }), { threshold: 0.07 });
    els.forEach(el => ob.observe(el));
    return () => ob.disconnect();
  }, []);
}

function usePageMeta() {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = "2027 年度好運頻率計畫 — Sofia | 情緒關係教練";
    const metas = [];
    const add = (attrs) => { const m = document.createElement("meta"); Object.entries(attrs).forEach(([k, v]) => m.setAttribute(k, v)); document.head.appendChild(m); metas.push(m); };
    if (PREVIEW) add({ name: "robots", content: "noindex, nofollow" });
    add({ property: "og:image", content: "https://www.sofiahealing.com/2027/img/og-2027.jpg" });
    return () => { document.title = prevTitle; metas.forEach(m => m.remove()); };
  }, []);
}

export default function Frequency2027({ go }) {
  useFade27();
  usePageMeta();
  const [planId, setPlanId] = useState("flex");
  const [chosen, setChosen] = useState([]);
  const [showResult, setShowResult] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");
  const [openFaq, setOpenFaq] = useState(null);
  const [openThemes, setOpenThemes] = useState([]);
  const [floatOn, setFloatOn] = useState(true);
  useEffect(() => {
    const targets = [document.getElementById("f27-choose"), document.querySelector(".site-footer"), document.querySelector(".f27-hero")].filter(Boolean);
    const seen = new Set();
    const ob = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? seen.add(e.target) : seen.delete(e.target)); setFloatOn(seen.size === 0); }, { threshold: 0.05 });
    targets.forEach(t => ob.observe(t));
    return () => ob.disconnect();
  }, []);
  const plan = PLANS.find(p => p.id === planId);
  const n = chosen.length;
  const valid = n >= plan.min && n <= plan.max;
  const canAdd = n < plan.max;
  const price = planPrice(plan, Math.max(n, plan.min));

  const scrollToChoose = () => document.getElementById("f27-choose")?.scrollIntoView({ behavior: "smooth", block: "start" });
  const pickPlan = (id, scroll) => {
    const next = PLANS.find(p => p.id === id);
    if (id !== planId) track("f2027_plan", { plan: id });
    setPlanId(id);
    setChosen(c => next.id === "all" ? THEMES.map(t => t.t) : c.slice(0, next.max));
    setShowResult(false);
    if (scroll) scrollToChoose();
  };
  const toggle = t => {
    setShowResult(false);
    if (plan.id === "all") return;
    setChosen(c => c.includes(t) ? c.filter(x => x !== t) : (c.length < plan.max ? [...c, t] : c));
  };
  const message = useMemo(() =>
    `Sofia 你好，我想了解《2027 年度好運頻率計畫》。\n\n我選擇：${plan.name}（${n} 項）\n方案價格：${money(price)}\n年度主題：${chosen.join("、")}\n\n我會透過網站上的付款連結完成付款，再麻煩你協助設定，謝謝！`,
    [plan, chosen, n, price]);
  const payHref = valid ? PAY_LINKS[n] : null;
  const [qr, setQr] = useState("");
  const [lineQr, setLineQr] = useState("");
  useEffect(() => {
    QRCode.toDataURL(LINE_ADD_URL, { margin: 1, width: 300, color: { dark: "#3D5A4C", light: "#FFFDF9" } }).then(setLineQr).catch(() => {});
  }, []);
  useEffect(() => {
    if (!showResult || !payHref) { setQr(""); return; }
    QRCode.toDataURL(payHref, { margin: 1, width: 360, color: { dark: "#3D5A4C", light: "#FFFDF9" } }).then(setQr).catch(() => setQr(""));
  }, [showResult, payHref]);
  const lineHref = "https://line.me/R/oaMessage/" + encodeURIComponent(LINE_ID) + "/?" + encodeURIComponent(message);
  const compose = () => {
    if (!valid) return;
    setShowResult(true);
    setCopyStatus(window.matchMedia("(max-width: 768px), (pointer: coarse)").matches ? "按「開啟 LINE」，訊息會自動帶入官方帳號的對話框。" : "電腦版請先按「複製訊息」，再用手機掃描右側 QR Code 加入官方 LINE，貼上傳送即可。");
    track("f2027_compose", { plan: plan.id, count: n, value: price, themes: chosen.join("|") });
    setTimeout(() => document.getElementById("f27-result")?.scrollIntoView({ behavior: "smooth", block: "nearest" }), 50);
  };
  const copy = async () => {
    let ok = false;
    try { if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(message); ok = true; } } catch (_) {}
    if (!ok) { const ta = document.getElementById("f27-text"); ta.focus(); ta.select(); try { ok = document.execCommand("copy"); } catch (_) {} }
    track("f2027_copy", { ok });
    setCopyStatus(ok ? "已複製！請開啟 LINE，貼上並傳給 Sofia。" : "自動複製未成功，請長按文字並選擇「複製」。");
  };

  const faqs = [
    ["可以選擇幾個主題？", `可以依需求自由選擇：2 個 ${money(3000)}；3～7 個每個 ${money(UNIT_PRICE)}；8 個全選 ${money(10000)}。年度中如果想再加入新的主題，隨時都可以，每多加一項 ${money(ADDON_PRICE)}。`],
    ["什麼時候可以開始？", "隨時都可以開始，不需要等到 1 月 1 日。從你開始的那一天起算，連續一整年。報名後，Sofia 會依照你選擇的主題完成年度設定，並在一開始就提供你的專屬年度頻率藍圖。"],
    ["專屬年度頻率藍圖什麼時候收到？", "在年度計畫開始時，你就會收到一份電子版《個人年度頻率藍圖》，內容依你所選的主題與實際分析資料整理。"],
    ["參加年度計畫還有其他好處嗎？", `有。從年度計畫開始起的一整年內，你與 Sofia 的每一次個人會談都享 ${SESSION_DISCOUNT}優惠。`],
    ["頻率調整需要我做什麼嗎？", "不需要。年度設定完成後，你不需要配戴任何設備，也不需要固定在線，照常生活即可。"],
  ];

  return (
    <div className="page frequency-page f27">
      {PREVIEW && <div className="f27-preview" role="note">預覽版本 · 價格與服務內容尚待 Sofia 最後確認，暫不對外公開</div>}

      {/* HERO */}
      <section className="frequency-hero f27-hero">
        <div className="f27-hero-bg" aria-hidden="true" />
        <div className="frequency-hero-overlay" />
        <div className="frequency-hero-inner">
          <div className="frequency-eyebrow fi">TimeWaver 頻率調整 · 2027 年度計畫</div>
          <h1 className="frequency-title fi">為自己，<br /><em>養一整年的好運</em></h1>
          <p className="frequency-lead fi">
            新的一年，讓心願不只停在許下的那一刻。<br />
            挑選你最重視的生活面向，為財富、健康、關係與未來，<br className="f27-br" />
            安排<strong>一整年的專屬頻率支持</strong>。
          </p>
          <div className="frequency-tags fi">
            {["隨時開始 · 走滿一年", "2～8 項自由選擇", "開始即享專屬藍圖", `一年內會談 ${SESSION_DISCOUNT}`].map(t => <span className="frequency-tag" key={t}>{t}</span>)}
          </div>
          <div className="f27-hero-actions fi">
            <button className="bp f27-bp-light" onClick={scrollToChoose}>挑選我的年度主題</button>
            <button className="f27-textlink" onClick={() => go("frequency")}>先了解 TimeWaver 頻率調整 →</button>
          </div>
        </div>
      </section>

      {/* INTENTION */}
      <section className="frequency-section">
        <div className="frequency-inner f27-intro">
          <div className="fi">
            <div className="frequency-label">The intention</div>
            <h2 className="frequency-heading">新的一年，<br />你想好好經營什麼？</h2>
            <div className="frequency-rule" />
          </div>
          <div className="f27-intro-copy fi">
            <p>有人期待財務更有方向，有人想把身體與情緒照顧好，也有人希望與重要的人相處得更自在。每個人的心願都不同，也值得被認真看待。</p>
            <p>《2027 年度好運頻率計畫》以 TimeWaver 頻率調整作為探索與支持的工具，讓你依照自己的生活重點，自由搭配多個年度主題，在整整一年裡持續被支持。</p>
            <p className="f27-quote">不必在不同心願之間二選一。這一年，從你最在意的開始。</p>
          </div>
        </div>
      </section>

      {/* INCLUDED */}
      <section className="f27-included">
        <div className="frequency-inner">
          <div className="fi">
            <div className="frequency-label">Every plan includes</div>
            <h2 className="frequency-heading">每一個年度方案，都包含</h2>
            <div className="frequency-rule" />
          </div>
          <div className="f27-inc-grid">
            {[
              ["01", "一整年頻率設定", "隨時都能開始，從開始那天起連續一年，你選擇的主題同步納入設定。"],
              ["02", "專屬年度頻率藍圖", "計畫一開始，就收到一份屬於你的《個人年度頻率藍圖》電子報告。"],
              ["03", `一年內會談 ${SESSION_DISCOUNT}`, "計畫開始後的一整年內，與 Sofia 的每一次個人會談都享優惠。"],
            ].map(([n, t, x]) => (
              <article className="f27-inc fi" key={n}><div className="f27-inc-n">{n}</div><h3>{t}</h3><p>{x}</p></article>
            ))}
          </div>
          <p className="f27-addon fi">年度中想再加入新的主題，隨時都可以，每多加一項 <strong>{money(ADDON_PRICE)}</strong>。<a className="f27-addon-link" href={ADDON_LINK} target="_blank" rel="noopener noreferrer" onClick={() => track("f2027_pay", { plan: "addon", count: 1, value: ADDON_PRICE, currency: "TWD" })}>已參加計畫，前往加購付款 →</a></p>
        </div>
      </section>

      {/* THEMES */}
      <section className="frequency-section f27-themes">
        <div className="frequency-inner">
          <div className="fi">
            <div className="frequency-label">Eight frequencies</div>
            <h2 className="frequency-heading">八種年度頻率，選出你今年最需要的</h2>
            <div className="frequency-rule" />
            <p className="f27-sub">每一個主題，都是一個對自己的溫柔承諾。看看「適合對象」，展開後是這一整年會陪著你的頻率焦點。</p>
          </div>
          <div className="f27-theme-grid fi">
            {THEMES.map((th, i) => {
              const open = openThemes.includes(i);
              return (
                <article className={"f27-theme" + (open ? " is-open" : "")} key={th.t}>
                  <div className="f27-theme-body">
                    <div className="f27-theme-head">
                      <figure className="f27-thumb">
                        <img src={`/2027/img/${th.img}.webp`} alt="" width="960" height="640" loading="lazy" decoding="async" />
                      </figure>
                      <div>
                        <div className="f27-theme-n">{String(i + 1).padStart(2, "0")} / {th.en}</div>
                        <h3><span className="f27-emoji" aria-hidden="true">{th.icon}</span>{th.t}</h3>
                        <p className="f27-theme-x">{th.x}</p>
                      </div>
                    </div>
                    <div className="f27-who"><span>適合對象｜如果你希望……</span><ul>{th.who.map(w => <li key={w}>{w}</li>)}</ul></div>
                    <button type="button" className="f27-toggle" aria-expanded={open} aria-controls={`f27-focus-${i}`}
                      onClick={() => { setOpenThemes(o => open ? o.filter(x => x !== i) : [...o, i]); if (!open) track("f2027_theme_expand", { theme: th.t }); }}>
                      {open ? "收起" : "展開整年的頻率焦點"}<i aria-hidden="true">{open ? "−" : "+"}</i>
                    </button>
                    <div className="f27-focus" id={`f27-focus-${i}`} hidden={!open}>
                      <div className="f27-focus-title">整年的頻率焦點</div>
                      <ul>{th.focus.map(f => <li key={f}>{f}</li>)}</ul>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* QUOTE */}
      <section className="f27-quote-band">
        <div className="frequency-inner">
          <blockquote className="f27-bigquote fi">
            <span aria-hidden="true">“</span>
            <p>當你先準備好了，<br />機會來臨時，也才能夠接得下來。</p>
            <cite>— Sofia</cite>
          </blockquote>
        </div>
      </section>

      {/* PLANS */}
      <section className="frequency-section f27-plans" id="f27-plans">
        <div className="frequency-inner">
          <div className="fi f27-center">
            <div className="frequency-label">Find your fit</div>
            <h2 className="frequency-heading">依照你的心願，選一份年度支持</h2>
            <div className="frequency-rule" />
          </div>
          <div className="f27-plan-grid">
            {PLANS.map((p, i) => (
              <article className={"f27-plan fi" + (p.featured ? " is-featured" : "")} key={p.id}>
                {p.featured && <div className="f27-ribbon">熱門選擇</div>}
                <div className="f27-plan-n">Plan {String(i + 1).padStart(2, "0")}</div>
                <h3>{p.name}</h3>
                <div className="f27-plan-count">{p.id === "focus" ? "選擇 2 個年度頻率" : p.id === "flex" ? "自由選擇 3～7 個年度頻率" : "8 個年度頻率全部包含"}</div>
                <div className="f27-price"><small>NT$</small>{(p.unit || p.price).toLocaleString("en-US")}{p.unit && <span className="f27-per"> / 個</span>}</div>
                {p.unit ? <div className="f27-price-note">3 個 {money(p.unit * 3)} 起，最多 7 個 {money(p.unit * 7)}</div> : <div className="f27-price-note">{p.id === "focus" ? "每個 NT$1,500" : "平均每個 NT$1,250"}</div>}
                <p className="f27-plan-desc">{p.desc}</p>
                <ul>
                  <li>{p.id === "focus" ? "2 項年度頻率設定" : p.id === "flex" ? "3～7 項，依需要自由搭配" : "8 項頻率全部包含"}</li>
                  <li>隨時開始，一整年頻率支持</li>
                  <li>開始即提供專屬年度藍圖</li>
                  <li>一年內個人會談 {SESSION_DISCOUNT}</li>
                </ul>
                <button className={p.featured ? "bp" : "f27-outline"} onClick={() => pickPlan(p.id, true)} aria-label={`挑選${p.name}（${p.short}）`}>挑選這個方案</button>
              </article>
            ))}
          </div>
          <p className="f27-small fi">年度中可隨時加入新主題，每項 {money(ADDON_PRICE)}。不同主題數量不代表不同的調和結果。</p>
        </div>
      </section>

      {/* REPORT */}
      <section className="frequency-section f27-report">
        <div className="frequency-inner f27-report-grid">
          <div className="f27-paper-wrap fi" aria-hidden="true">
            <div className="f27-paper back" /><div className="f27-paper mid" />
            <div className="f27-paper front">
              <div className="f27-paper-top">SOFIA <span>2027</span></div>
              <div className="f27-paper-orn">✧</div>
              <small>Personal Annual Blueprint</small>
              <h3>你的年度<br />頻率藍圖</h3>
              <div className="f27-paper-line" />
              <p>心願 · 覺察 · 行動</p>
            </div>
          </div>
          <div className="fi">
            <div className="frequency-label">A gift to begin</div>
            <h2 className="frequency-heading">一份看得見的心意，<br />陪你開啟新的一年</h2>
            <div className="frequency-rule" />
            <p className="f27-report-lead">每一位參加年度計畫的朋友，都會收到一份《個人年度頻率藍圖》電子報告。不是等到一年結束才回頭看，而是在開始的時候，先替自己的方向留下一份清楚的紀錄。</p>
            <ol className="f27-checks">
              <li><span>01</span><div><strong>年度願望與主題</strong><p>整理你親自選擇的生活面向與目標。</p></div></li>
              <li><span>02</span><div><strong>分析整理與設定方向</strong><p>依實際 TimeWaver 資料進行探索性整理。</p></div></li>
              <li><span>03</span><div><strong>Sofia 的生活提醒</strong><p>搭配可以實踐的小練習，把心願放進日常。</p></div></li>
            </ol>
          </div>
        </div>
      </section>

      {/* SELECTOR */}
      <section className="frequency-section f27-choose" id="f27-choose">
        <div className="frequency-inner f27-choose-grid">
          <div className="fi">
            <div className="frequency-label">Design your year</div>
            <h2 className="frequency-heading">你的 2027，<br />想先從哪裡開始？</h2>
            <div className="frequency-rule" />
            <p className="f27-sub">選擇方案，再挑選對你最重要的主題。完成後，訊息會整理好，直接透過 LINE 傳給 Sofia。</p>
          </div>
          <div className="f27-selector">
            <div className="f27-step"><span>Step 01</span><h3>選擇方案</h3></div>
            <div className="f27-sel-plans" role="group" aria-label="年度方案">
              {PLANS.map(p => (
                <button key={p.id} type="button" aria-pressed={p.id === planId} className="f27-sel-plan" onClick={() => pickPlan(p.id)}>
                  <strong>{p.short}</strong><small>{p.unit ? `每個 ${money(p.unit)}` : money(p.price)}</small>
                </button>
              ))}
            </div>
            <div className="f27-step second"><span>Step 02</span><h3>{plan.id === "all" ? "8 個頻率全部包含" : plan.id === "flex" ? "挑選 3～7 個年度頻率" : "挑選 2 個年度頻率"}</h3><small aria-live="polite">{
              plan.id === "all" ? "全部已選 ✓" :
              n < plan.min ? `${plan.id === "flex" ? "至少" : ""}還要選 ${plan.min - n} 項` :
              canAdd ? `已選 ${n} 項 · 還可以再加 ${plan.max - n} 項` : `已選滿 ${n} 項 ✓`}</small></div>
            <div className="f27-sel-themes">
              {THEMES.map(th => {
                const on = chosen.includes(th.t);
                return (
                  <label key={th.t} className={"f27-opt" + (on ? " on" : "") + ((!on && !canAdd) || plan.id === "all" ? " off" : "")}>
                    <input type="checkbox" checked={on} disabled={(!on && !canAdd) || plan.id === "all"} onChange={() => toggle(th.t)} />
                    <i aria-hidden="true">{th.icon}</i><span>{th.t}</span>
                  </label>
                );
              })}
            </div>
            <div className="f27-summary" aria-live="polite">
              <div><span>你的年度計畫</span><strong>{plan.name} · {Math.max(n, plan.min)} 項頻率</strong></div>
              <div className="f27-summary-price">{money(price)}{plan.unit && n < plan.min ? <small> 起</small> : null}</div>
            </div>
            {plan.id === "flex" && n === 7 && <button type="button" className="f27-upsell" onClick={() => pickPlan("all")}>再多 {money(10000 - UNIT_PRICE * 7)}，就能 8 個全選 →</button>}
            <div className="f27-tags">{chosen.length ? chosen.map(c => <span key={c}>{c}</span>) : <span className="empty">尚未選擇主題</span>}</div>
            <button className="bp f27-submit" type="button" disabled={!valid} onClick={compose}>
              {valid ? "下一步：傳 LINE 並付款" : plan.id === "flex" ? `請至少選 ${plan.min} 個頻率` : `請先選滿 ${plan.min} 個頻率`}
            </button>
            <p className="f27-explain">訊息由你自己確認後送出；此網頁不會收集或傳送任何個人資料。</p>
            {showResult && (
              <div className="f27-result" id="f27-result">
                <div className="f27-pay-step">
                  <div className="f27-pay-n">01</div>
                  <div className="f27-pay-body">
                    <h4>傳 LINE 告訴 Sofia 你選的頻率</h4>
                    <textarea id="f27-text" readOnly value={message} aria-label="LINE 詢問訊息" />
                    <div className="f27-pay-row">
                      <div className="f27-pay-cta">
                        <div className="f27-result-actions">
                          <a className="bp" href={lineHref} target="_blank" rel="noopener noreferrer" onClick={() => track("f2027_line", { plan: plan.id })}>開啟 LINE，帶入這段訊息</a>
                          <button type="button" className="f27-outline" onClick={copy}>複製訊息</button>
                        </div>
                        <p role="status">{copyStatus}</p>
                      </div>
                      {lineQr && (
                        <figure className="f27-qr">
                          <img src={lineQr} alt="Sofia 官方 LINE @567avtfh 的 QR Code" width="148" height="148" />
                          <figcaption>手機掃描<br />加入官方 LINE</figcaption>
                        </figure>
                      )}
                    </div>
                  </div>
                </div>
                {payHref && (
                  <div className="f27-pay-step">
                    <div className="f27-pay-n">02</div>
                    <div className="f27-pay-body">
                      <h4>前往付款</h4>
                      <p className="f27-pay-amt">{plan.name} · {n} 項頻率　<strong>{money(price)}</strong></p>
                      <div className="f27-pay-row">
                        <div className="f27-pay-cta">
                          <a className="bp f27-pay-btn" href={payHref} target="_blank" rel="noopener noreferrer" onClick={() => track("f2027_pay", { plan: plan.id, count: n, value: price, currency: "TWD" })}>前往藍新金流付款 {money(price)}</a>
                          <p className="f27-pay-note">付款頁面由藍新金流提供，金額已依你的選擇設定好。</p>
                        </div>
                        {qr && (
                          <figure className="f27-qr">
                            <img src={qr} alt={`付款 QR Code，金額 ${money(price)}`} width="148" height="148" />
                            <figcaption>用手機掃描付款</figcaption>
                          </figure>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="frequency-section">
        <div className="frequency-inner">
          <div className="fi">
            <div className="frequency-label">FAQ</div>
            <h2 className="frequency-heading">關於年度計畫</h2>
            <div className="frequency-rule" />
          </div>
          <div className="frequency-faq fi">
            {faqs.map(([q, a], i) => (
              <div className={`frequency-faq-item${openFaq === i ? " is-open" : ""}`} key={q}>
                <button className="frequency-faq-button" aria-expanded={openFaq === i} onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                  <span>{q}</span><span className="frequency-faq-icon">+</span>
                </button>
                <div className="frequency-faq-answer">{a}</div>
              </div>
            ))}
            <div className="frequency-note">本頁「好運」「頻率」等用語用於個人意圖與探索性描述。TimeWaver 與頻率調整屬於自我覺察及生活狀態整理的輔助工具，不進行疾病診斷或治療。實際感受因人而異，本服務不保證特定結果，也不取代醫療、心理或其他專業協助。</div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="frequency-cta">
        <div className="frequency-cta-bg" />
        <div className="frequency-cta-overlay" />
        <div className="frequency-cta-inner fi">
          <div className="frequency-label">Sofia · 2027</div>
          <h2>先安頓好情緒，<br />好運自然會發生</h2>
          <p>帶著自己的心願，開始新的篇章。</p>
          <button className="bp" onClick={scrollToChoose}>開始挑選年度主題</button>
          <button className="f27-textlink f27-cta-link" onClick={() => go("frequency")}>認識 TimeWaver 頻率調整 →</button>
        </div>
      </section>

      <button className={"f27-float" + (floatOn ? "" : " is-hidden")} onClick={scrollToChoose} aria-hidden={!floatOn} tabIndex={floatOn ? 0 : -1}>選擇我的年度主題</button>
    </div>
  );
}
