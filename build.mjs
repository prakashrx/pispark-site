// Builds the site into _site/ from the current Stable releases: the landing page with PiSpark's
// version and the Android download, PiSpark's install scripts, and the guide in PiSpark's docs/guide.
// PISPARK_SOURCE=<a pispark checkout> takes the scripts and the guide from there instead, to preview them.
import { cp, mkdir, readFile, rm, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { Marked } from "marked"

const site = "_site"
const github = "https://github.com/prakashrx/pispark"
const auth = process.env.GITHUB_TOKEN ? { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` } : {}

async function get(url) {
  const response = await fetch(url, { headers: auth })
  if (!response.ok) throw new Error(`${url}: ${response.status}`)
  return response
}

async function stable(repo) {
  const release = await (await get(`https://api.github.com/repos/prakashrx/${repo}/releases/latest`)).json()
  if (!/^v\d+\.\d+\.\d+$/.test(release.tag_name)) throw new Error(`${repo}: ${release.tag_name} is not a Stable release`)
  return release
}

const pispark = await stable("pispark")
const android = await stable("pispark-mobile")
const apks = android.assets.filter((asset) => asset.name.endsWith(".apk"))
if (apks.length !== 1) throw new Error(`pispark-mobile ${android.tag_name}: expected one APK`)

const source = process.env.PISPARK_SOURCE
const tag = pispark.tag_name
const read = source
  ? (path) => readFile(join(source, path))
  : async (path) => Buffer.from(await (await get(`https://raw.githubusercontent.com/prakashrx/pispark/${tag}/${path}`)).arrayBuffer())

const fill = (template, values) => template.replace(/{{(\w+)}}/g, (_, name) => {
  if (!(name in values)) throw new Error(`no value for {{${name}}}`)
  return values[name]
})
const parts = {
  head: await readFile("parts/head.html", "utf8"),
  header: await readFile("parts/header.html", "utf8"),
  footer: await readFile("parts/footer.html", "utf8"),
}

await rm(site, { recursive: true, force: true })
await mkdir(site)
for (const file of ["site.css", "docs.css", "site.js", "assets", "manifest.webmanifest"]) await cp(file, join(site, file), { recursive: true })
await writeFile(join(site, ".nojekyll"), "")

await writeFile(join(site, "index.html"), fill(await readFile("index.html", "utf8"), {
  ...parts,
  pispark_tag: tag,
  android_tag: android.tag_name,
  android_apk: apks[0].browser_download_url,
}))
// GitHub Pages answers any address it has no page for with this one.
await writeFile(join(site, "404.html"), fill(await readFile("404.html", "utf8"), parts))
await writeFile(join(site, "install"), await read("install/install.sh"))
await writeFile(join(site, "install.ps1"), await read("install/install.ps1"))

// The guide: its README lists the pages in order, under the headings that group them.
// The first page is /docs/ itself, the others /docs/<name>/.
const guide = "docs/guide"
const contents = new Marked().lexer(String(await read(`${guide}/README.md`)))
const pages = []
const nav = []
for (const token of contents) {
  if (token.type === "heading" && token.depth === 2) nav.push(`      <p>${token.text}</p>`)
  if (token.type !== "list") continue
  for (const item of token.items) {
    const link = item.tokens[0].tokens.find((t) => t.type === "link")
    const name = link.href.replace(/\.md$/, "")
    pages.push({ file: link.href, title: link.text, url: pages.length ? `/docs/${name}/` : "/docs/" })
    nav.push(`      <a href="${pages.at(-1).url}">${link.text}</a>`)
  }
}
const urls = new Map(pages.map((page) => [page.file, page.url]))
const escape = (text) => text.replace(/[&<>"]/g, (c) => `&${{ "&": "amp", "<": "lt", ">": "gt", '"': "quot" }[c]};`)
const slug = (text) => text.toLowerCase().replace(/<[^>]+>/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")
const copy = '<button class="copy" aria-label="Copy the command"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"/><path d="M5 15V5a1 1 0 0 1 1-1h9"/></svg></button>'

// Links between pages go to their address on the site; other links into the repo go to GitHub.
const images = new Set()
function link(token) {
  if (token.type === "image") {
    images.add(token.href)
    token.href = `/docs/${token.href}`
  }
  if (token.type !== "link" || /^[a-z]+:/.test(token.href) || token.href.startsWith("#")) return
  const [file, anchor] = token.href.split("#")
  const url = urls.get(file) ?? `${github}/blob/${tag}/${join(guide, file)}`
  token.href = anchor ? `${url}#${anchor}` : url
}
const marked = new Marked({
  renderer: {
    heading({ tokens, depth }) {
      const text = this.parser.parseInline(tokens)
      return depth === 1 ? `<h1>${text}</h1>\n` : `<h${depth} id="${slug(text)}">${text}</h${depth}>\n`
    },
    code({ text, lang }) {
      // A one-line command gets the landing page's command box, with a copy button.
      if (["sh", "powershell"].includes(lang) && !text.includes("\n")) return `<div class="command"><code>${escape(text)}</code>${copy}</div>\n`
      return `<pre><code>${escape(text)}</code></pre>\n`
    },
  },
})

for (const page of pages) {
  const markdown = String(await read(`${guide}/${page.file}`))
  const tokens = marked.lexer(markdown)
  marked.walkTokens(tokens, link)
  const description = tokens.find((t) => t.type === "paragraph")?.text ?? page.title
  const html = fill(await readFile("parts/docs.html", "utf8"), {
    ...parts,
    title: escape(page.title),
    description: escape(description.replace(/[*_`[\]]|\(.*?\)/g, "")),
    pages: nav.join("\n").replace(`href="${page.url}"`, `href="${page.url}" aria-current="page"`),
    content: marked.parser(tokens),
    source: `${github}/blob/main/${guide}/${page.file}`,
  })
  await mkdir(join(site, page.url), { recursive: true })
  await writeFile(join(site, page.url, "index.html"), html)
}
for (const image of images) {
  await mkdir(join(site, "docs", image, ".."), { recursive: true })
  await writeFile(join(site, "docs", image), await read(`${guide}/${image}`))
}
console.log(`Built PiSpark ${tag}, Android ${android.tag_name}, ${pages.length} guide pages${source ? ` from ${source}` : ""}`)
