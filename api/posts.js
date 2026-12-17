/* Notion 文章來源 API
   放置位置：api/posts.js（Vercel Serverless Function）

   需要的環境變數（Vercel → Settings → Environment Variables）：
     NOTION_TOKEN    ntn_ 開頭的 Access token
     NOTION_PAGE_ID  「文章」頁面 ID（3cb32ce92d728031b076e24018bf3599）
     NOTION_DB_ID    選填。若直接知道資料庫 ID 可填，會略過自動搜尋。

   用法：
     GET /api/posts            → 文章列表（只回 Published 打勾的）
     GET /api/posts?id=<pageId> → 單篇文章（含內文區塊）
------------------------------------------------------------------ */

const NOTION = "https://api.notion.com/v1";
const VERSION = "2022-06-28";

let cachedDbId = null;

/** 容錯：從任何貼法（p/xxx、完整網址、帶連字號）取出 32 碼 Notion ID */
const cleanId = (v) => {
  const hex = String(v || "").replace(/[^0-9a-fA-F]/g, "");
  return hex.length >= 32 ? hex.slice(-32) : hex;
};

const nfetch = async (path, init = {}) => {
  const r = await fetch(NOTION + path, {
    ...init,
    headers: {
      Authorization: `Bearer ${process.env.NOTION_TOKEN}`,
      "Notion-Version": VERSION,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  if (!r.ok) throw new Error(`Notion ${path} → ${r.status} ${await r.text()}`);
  return r.json();
};

/** 從「文章」頁面裡找出內嵌的資料庫 ID */
const resolveDbId = async () => {
  if (process.env.NOTION_DB_ID) return cleanId(process.env.NOTION_DB_ID);
  if (cachedDbId) return cachedDbId;
  const pageId = cleanId(process.env.NOTION_PAGE_ID);
  const { results } = await nfetch(`/blocks/${pageId}/children?page_size=100`);
  const db = results.find((b) => b.type === "child_database");
  if (!db) throw new Error("在該頁面找不到資料庫，請確認頁面 ID 與連線權限");
  cachedDbId = db.id;
  return db.id;
};

const plain = (rich = []) => rich.map((t) => t.plain_text).join("");

const richText = (rich = []) =>
  rich.map((t) => ({
    text: t.plain_text,
    bold: !!t.annotations?.bold,
    italic: !!t.annotations?.italic,
    href: t.href || null,
  }));

const fileUrl = (prop) => {
  const f = prop?.files?.[0];
  if (!f) return null;
  return f.type === "external" ? f.external.url : f.file?.url || null;
};

// 已存到網站上的封面（FB 圖片連結會過期，這些改用網站自己的檔案）
const LOCAL_COVERS = new Set([
  "3d532ce92d7280098c3ed0205c8e353e", "3d232ce92d7280afb8a7ce83dac70a31",
  "3d232ce92d72804eacbedc73fa10a98d", "3d232ce92d7280c5ac38d5b98ce7284e",
  "3d032ce92d728074bdedc4e200521329", "3d032ce92d72802c8e58edd50c3c7775",
  "3cc32ce92d7280f28407eef8bcf64c26", "3cb32ce92d728047857aea7f49e76dbc",
  "43932ce92d7280d6b27fc7c92618d648",
  "43932ce92d728191a050edc00fbf302d",
  "43932ce92d72818c8c7cdf13222edaba",
  "43932ce92d7281aa9f8dce4e254d99b4",
  "43932ce92d7281698613d604702bb571",
  "43932ce92d728117b94fdeb41332c2e0",
  "43932ce92d728168b319e8cccae7b4cf",
  "43932ce92d72814498b3c02dac51cff5",
  "43932ce92d72811087dec73e15bbc0e8",
  "43932ce92d7281a18e42e7da8144162e",
  "43932ce92d728142b299d8089ce1a9b0",
  "43932ce92d7281eb94d2f94e486ad296",
  "43932ce92d7281b9b28dc6c662ddedff",
  "43932ce92d728150acccd0a268d9396a",
  "43932ce92d7281bb9603f8d5093706b7",
  "43932ce92d728129a254db801ae5c66a",
  "43932ce92d7281df9877ca3024b4e55d",
  "43932ce92d728162828cf53664a21df3",
  "43932ce92d728197bef2de3955f5262d",
  "43932ce92d7281f09f9afe9e83ca470f",
  "43932ce92d72818ca1c2c17348e6f2f1",
  "43932ce92d7281fcaec7e515706242fe",
  "43932ce92d72818996c4c940085666dd",
  "43932ce92d72813a80b5c27c3be0349c",
  "43932ce92d7281ba9925f40bf8e4a07f",
  "43932ce92d728177aff1d0c66bff676c",
  "43932ce92d7281c9a635c9658ad5755c",
  "43932ce92d7281498d1aef5b4067bb43",
  "43932ce92d7281518d4fc45889093e40",
  "43932ce92d728159b804da48c9d6db08",
  "43932ce92d72812eb889c8f622acc76a",
  "43932ce92d72811b8da7de5b890451e1",
  "43932ce92d7281258d0ad51da963efe9",
  "43932ce92d72816baaadd2921b5d89ff",
  "43932ce92d7281b5ae4af7f391eb585b",
  "43932ce92d728137ba7efe323d23792b",
  "43932ce92d7281a9aa76d90a2e72ae45",
  "43932ce92d7281228751e00847c63dac",
  "43932ce92d7281708ccbd7432b40d0ef",
]);

const mapRow = (page) => {
  const p = page.properties || {};
  return {
    id: page.id,
    title: plain(p.Title?.title),
    category: p.Category?.select?.name || "",
    excerpt: plain(p.Excerpt?.rich_text),
    date: p.Date?.date?.start || page.created_time?.slice(0, 10) || "",
    readTime: plain(p.ReadTime?.rich_text),
    cover: (LOCAL_COVERS.has(page.id.replace(/-/g, "")) && `/journal/${page.id.replace(/-/g, "")}.jpg`) || fileUrl(p.Cover) || page.cover?.external?.url || page.cover?.file?.url || null,
  };
};

/** Notion 區塊 → 前端好處理的簡單格式 */
const mapBlock = (b) => {
  switch (b.type) {
    case "paragraph":
      return { type: "p", rich: richText(b.paragraph.rich_text) };
    case "heading_1":
    case "heading_2":
      return { type: "h2", rich: richText(b[b.type].rich_text) };
    case "heading_3":
      return { type: "h3", rich: richText(b.heading_3.rich_text) };
    case "quote":
      return { type: "quote", rich: richText(b.quote.rich_text) };
    case "bulleted_list_item":
    case "numbered_list_item":
      return { type: "li", rich: richText(b[b.type].rich_text) };
    case "callout":
      return { type: "callout", rich: richText(b.callout.rich_text) };
    case "divider":
      return { type: "hr" };
    case "image": {
      const src = b.image.type === "external" ? b.image.external.url : b.image.file?.url;
      return src ? { type: "img", src, caption: plain(b.image.caption) } : null;
    }
    default:
      return null;
  }
};

const estimateRead = (blocks) => {
  const chars = blocks.reduce((n, b) => n + (b.rich ? b.rich.map((r) => r.text).join("").length : 0), 0);
  return Math.max(2, Math.round(chars / 350)) + " 分鐘";
};

export default async function handler(req, res) {
  if (!process.env.NOTION_TOKEN || !process.env.NOTION_PAGE_ID) {
    return res.status(200).json({
      ok: false,
      posts: [],
      error: "尚未設定環境變數",
      debug: {
        hasToken: !!process.env.NOTION_TOKEN,
        tokenPrefix: (process.env.NOTION_TOKEN || "").slice(0, 4),
        hasPageId: !!process.env.NOTION_PAGE_ID,
        pageIdLen: (process.env.NOTION_PAGE_ID || "").length,
        cleanedPageId: cleanId(process.env.NOTION_PAGE_ID),
        deployedAt: new Date().toISOString(),
      },
    });
  }

  try {
    const { id } = req.query || {};

    if (id) {
      const page = await nfetch(`/pages/${id}`);
      let blocks = [];
      let cursor;
      do {
        const q = cursor ? `?start_cursor=${cursor}&page_size=100` : "?page_size=100";
        const data = await nfetch(`/blocks/${id}/children${q}`);
        blocks = blocks.concat(data.results);
        cursor = data.has_more ? data.next_cursor : null;
      } while (cursor);

      let content = blocks.map(mapBlock).filter(Boolean);
      const post = mapRow(page);

      if (content.length === 0 && post.excerpt) {
        content = post.excerpt
          .split(/\n{1,}/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((s) => ({ type: "p", rich: [{ text: s, bold: false, italic: false, href: null }] }));
      }
      if (!post.readTime) post.readTime = estimateRead(content);

      res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=600");
      return res.status(200).json({ ok: true, post, content });
    }

    const dbId = await resolveDbId();
    const data = await nfetch(`/databases/${dbId}/query`, {
      method: "POST",
      body: JSON.stringify({
        filter: { property: "Published", checkbox: { equals: true } },
        sorts: [{ property: "Date", direction: "descending" }],
        page_size: 50,
      }),
    });

    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=600");
    return res.status(200).json({ ok: true, posts: data.results.map(mapRow) });
  } catch (error) {
    console.error(error);
    return res.status(200).json({ ok: false, posts: [], error: String(error.message || error) });
  }
}
