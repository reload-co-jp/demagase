import { getAllArticles, getConclusion, getUpdatedAt } from "lib/articles"
import {
  absoluteUrl,
  getSeoDescription,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_URL,
} from "lib/seo"

export const dynamic = "force-static"

const FEED_LIMIT = 50

function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;")
}

/** 新着記事の RSS 2.0 フィード。検索エンジンやフィードリーダーへの新着通知に使う */
export function GET(): Response {
  const articles = getAllArticles().slice(0, FEED_LIMIT)
  const lastBuildDate = articles[0]
    ? new Date(getUpdatedAt(articles[0])).toUTCString()
    : new Date().toUTCString()

  const items = articles
    .map((article) => {
      const url = absoluteUrl(`/articles/${article.id}/`)
      const description = getSeoDescription(
        `${getConclusion(article)}${article.explanation}`,
        200
      )
      return [
        "    <item>",
        `      <title>${escapeXml(article.title)}</title>`,
        `      <link>${url}</link>`,
        `      <guid isPermaLink="true">${url}</guid>`,
        `      <pubDate>${new Date(article.created_at).toUTCString()}</pubDate>`,
        `      <category>${escapeXml(article.category)}</category>`,
        `      <description>${escapeXml(description)}</description>`,
        "    </item>",
      ].join("\n")
    })
    .join("\n")

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escapeXml(SITE_NAME)}｜雑学デマ検証サイト</title>
    <link>${SITE_URL}/</link>
    <description>${escapeXml(SITE_DESCRIPTION)}</description>
    <language>ja</language>
    <lastBuildDate>${lastBuildDate}</lastBuildDate>
    <atom:link href="${absoluteUrl("/feed.xml")}" rel="self" type="application/rss+xml" />
${items}
  </channel>
</rss>
`

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  })
}
