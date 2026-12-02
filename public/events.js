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
