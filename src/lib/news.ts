import Parser from "rss-parser";

export type RawNewsItem = {
  title: string;
  link: string;
  pubDate?: string;
  isoDate?: string;
  content?: string;
  contentSnippet?: string;
  source?: string;
};

export type CuratedNewsItem = {
  title: string;
  source: string;
  publishedAt: Date;
  summary: string;
  googleNewsUrl: string;
};

export type CuratedPackage = {
  generatedAt: Date;
  stories: CuratedNewsItem[];
};

const parser = new Parser<unknown, RawNewsItem>({
  customFields: {
    item: [["source", "source"]],
  },
});

const GOOGLE_NEWS_QUERIES = [
  {
    label: "Technology",
    query: "technology",
  },
  {
    label: "Space Exploration",
    query: '"space exploration" OR "space technology"',
  },
];

const GOOGLE_NEWS_BASE =
  "https://news.google.com/rss/search?hl=en-US&gl=US&ceid=US:en&q=";

export async function fetchLatestNews(): Promise<CuratedPackage> {
  const feeds = await Promise.all(
    GOOGLE_NEWS_QUERIES.map(async ({ query }) => {
      const url = `${GOOGLE_NEWS_BASE}${encodeURIComponent(query)}`;
      try {
        const response = await fetch(url, {
          headers: {
            "User-Agent":
              "TechSpaceAI/1.0 (https://agentic-0403dfcd.vercel.app)",
          },
          cache: "no-store",
        });

        if (!response.ok) {
          throw new Error(
            `Failed to fetch Google News feed for query: ${response.status}`
          );
        }

        const xml = await response.text();
        return parser.parseString(xml);
      } catch (error) {
        console.error("Google News request failed", { query, error });
        return { items: [] };
      }
    })
  );

  const rawItems = feeds.flatMap((feed) => feed.items ?? []);

  const now = Date.now();
  const seen = new Map<string, CuratedNewsItem>();

  for (const item of rawItems) {
    if (!item.title || !item.link || !item.pubDate) continue;

    const publishedAt = new Date(item.isoDate ?? item.pubDate);
    const timeDiff = now - publishedAt.getTime();
    const within24Hours = timeDiff >= 0 && timeDiff <= 1000 * 60 * 60 * 24;

    if (!within24Hours) continue;

    const key = item.title.trim().toLowerCase();
    if (seen.has(key)) continue;

    seen.set(key, {
      title: item.title.trim(),
      source: item.source?.trim() || "Google News",
      publishedAt,
      summary: (item.contentSnippet || "")
        .replace(/\s+/g, " ")
        .replace(/\s+$/, "")
        .trim(),
      googleNewsUrl: normalizeGoogleLink(item.link),
    });
  }

  const stories = Array.from(seen.values())
    .sort((a, b) => b.publishedAt.getTime() - a.publishedAt.getTime())
    .slice(0, 3);

  return {
    generatedAt: new Date(),
    stories,
  };
}

function normalizeGoogleLink(link: string) {
  try {
    const url = new URL(link);
    if (url.hostname === "news.google.com") {
      if (url.pathname.startsWith("/rss/")) {
        url.pathname = url.pathname.replace("/rss", "");
      }
      const actualUrl = url.searchParams.get("url");
      if (actualUrl) {
        return actualUrl;
      }
      url.searchParams.delete("oc");
      return url.toString();
    }
  } catch (error) {
    console.error("Failed to normalize Google News link", error);
  }
  return link;
}
