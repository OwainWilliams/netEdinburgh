// Runs at build time: saves the latest .NET Blog posts to public/blog.json.
// Never fails the build: on any error it writes an empty list instead.
import { writeFileSync, existsSync } from "node:fs"

const FEED = process.env.BLOG_FEED_URL ?? "https://devblogs.microsoft.com/dotnet/feed/"
const OUT = process.argv[2] ?? "public/blog.json"

const tag = (xml, name) => {
  const m = xml.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`))
  return m ? m[1].replace(/^<!\[CDATA\[|\]\]>$/g, "").trim() : ""
}
const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#0?39;|&#8217;/g, "'")

export function parseFeed(xml, limit = 5) {
  return xml
    .split("<item>")
    .slice(1)
    .map((item) => ({
      title: decode(tag(item, "title")),
      url: tag(item, "link"),
      date: new Date(tag(item, "pubDate")).toISOString().slice(0, 10),
    }))
    .filter((p) => p.title && p.url.startsWith("https://"))
    .slice(0, limit)
}

if (process.argv[1].endsWith("fetch-blog.mjs")) {
  try {
    const res = await fetch(FEED, { signal: AbortSignal.timeout(15000) })
    if (!res.ok) throw new Error(`Feed returned ${res.status}`)
    const posts = parseFeed(await res.text())
    writeFileSync(OUT, JSON.stringify(posts))
    console.log(`Saved ${posts.length} blog posts to ${OUT}`)
  } catch (err) {
    console.warn("Could not fetch blog feed:", err.message)
    if (!existsSync(OUT)) writeFileSync(OUT, "[]")
  }
}
