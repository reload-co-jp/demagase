import { JsonLd } from "components/elements/json-ld"
import { Suspense } from "react"
import type { Metadata } from "next"
import Link from "next/link"
import { Article } from "types/article"
import {
  getAllArticles,
  getAllCategories,
  isCategoryIndexable,
} from "lib/articles"
import { absoluteUrl, categoryPath, SITE_NAME, SITE_URL } from "lib/seo"
import { ArticleCard } from "components/elements/article-card"
import { ArticleListClient } from "components/features/article-list-client"

export const metadata: Metadata = {
  title: "記事一覧",
  description:
    "雑学・トリビアのデマ検証記事の一覧。カテゴリやタグで絞り込めます。",
  alternates: { canonical: "/articles/" },
  openGraph: {
    title: "記事一覧",
    description:
      "雑学・トリビアのデマ検証記事の一覧。カテゴリやタグで絞り込めます。",
    url: "/articles/",
  },
  twitter: {
    card: "summary_large_image",
    title: "記事一覧 | DemaGase",
    description:
      "雑学・トリビアのデマ検証記事の一覧。カテゴリやタグで絞り込めます。",
  },
}

/**
 * useSearchParams を使うクライアント一覧は静的書き出し時に描画されないため、
 * 初期HTMLには全記事とカテゴリへのリンクを出してクローラーが辿れるようにする。
 */
const StaticArticleList = ({
  articles,
  categories,
}: {
  articles: Article[]
  categories: string[]
}) => (
  <div>
    <nav
      aria-label="カテゴリ"
      style={{
        display: "flex",
        flexWrap: "wrap",
        gap: "0.5rem",
        marginBottom: "1rem",
      }}
    >
      {categories.map((cat) => (
        <Link key={cat} href={categoryPath(cat)} className="btn">
          {cat}
        </Link>
      ))}
    </nav>
    <p
      style={{
        fontSize: "0.8125rem",
        color: "var(--muted)",
        marginBottom: "0.75rem",
      }}
    >
      {articles.length}件の記事
    </p>
    <div className="dense-list">
      {articles.map((article) => (
        <ArticleCard key={article.id} article={article} />
      ))}
    </div>
  </div>
)

const ArticlesPage = () => {
  const articles = getAllArticles()
  const categories = getAllCategories()
  const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${SITE_NAME} 記事一覧`,
    url: absoluteUrl("/articles/"),
    description:
      "雑学・トリビアのデマ検証記事の一覧。カテゴリやタグで絞り込めます。",
    inLanguage: "ja-JP",
    isPartOf: { "@type": "WebSite", name: SITE_NAME, url: SITE_URL },
  }
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "ホーム",
        item: `${SITE_URL}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "記事一覧",
        item: `${SITE_URL}/articles/`,
      },
    ],
  }

  const itemListJsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: `${SITE_NAME} 記事一覧`,
    numberOfItems: articles.length,
    itemListElement: articles.map((article, index) => ({
      "@type": "ListItem",
      position: index + 1,
      url: absoluteUrl(`/articles/${article.id}/`),
      name: article.title,
    })),
  }

  return (
    <div>
      <JsonLd data={collectionPageJsonLd} />
      <JsonLd data={breadcrumbJsonLd} />
      <JsonLd data={itemListJsonLd} />
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          borderRadius: "4px",
          padding: "1rem",
          marginBottom: "1rem",
        }}
      >
        <h1
          style={{
            fontSize: "1.4rem",
            fontWeight: 800,
            marginBottom: "0.35rem",
          }}
        >
          記事一覧
        </h1>
        <p style={{ color: "var(--muted)", fontSize: "0.875rem" }}>
          新着順で雑学デマ検証記事を一覧表示。
        </p>
      </div>
      <Suspense
        fallback={
          <StaticArticleList
            articles={articles}
            categories={categories.filter(isCategoryIndexable)}
          />
        }
      >
        <ArticleListClient articles={articles} categories={categories} />
      </Suspense>
    </div>
  )
}

export default ArticlesPage
