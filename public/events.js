const list = document.getElementById("events-list")
const meetup = '<a href="/meetup">See our Meetup page</a>'

function el(tag, cls, text) {
  const e = document.createElement(tag)
  if (cls) e.className = cls
  if (text) e.textContent = text
  return e
}

fetch("/api/events")
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((events) => {
    list.replaceChildren()
    if (!events.length) {
      list.innerHTML = `<p class="muted">No events announced yet. ${meetup} to be the first to hear.</p>`
      return
    }
    for (const ev of events) {
      const a = el("a", "card event")
      a.href = ev.url
      a.append(el("span", "when", ev.when), el("h3", "", ev.title))
      if (ev.location) a.append(el("span", "where", "📍 " + ev.location))
      list.append(a)
    }
  })
  .catch(() => {
    list.innerHTML = `<p class="muted">Couldn't load events right now. ${meetup}.</p>`
  })

// Latest .NET Blog posts (public/blog.json is generated at build time)
const blog = document.getElementById("blog-list")
fetch("/blog.json")
  .then((r) => (r.ok ? r.json() : Promise.reject()))
  .then((posts) => {
    if (!posts.length) throw new Error("empty")
    blog.replaceChildren()
    for (const p of posts) {
      const a = el("a", "card event")
      a.href = p.url
      a.append(el("span", "when", p.date), el("h3", "", p.title))
      blog.append(a)
    }
  })
  .catch(() => {
    blog.innerHTML = '<p class="muted">Read the <a href="https://devblogs.microsoft.com/dotnet/">.NET Blog</a>.</p>'
  })
