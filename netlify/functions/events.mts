import type { Config } from "@netlify/functions"

const FEED = "https://www.meetup.com/dotnetedinburgh/events/ical/"

type Event = { title: string; start: number; when: string; location: string; url: string }

// Read one property from a VEVENT block, e.g. DTSTART;TZID=Europe/London:2026...
function prop(block: string, name: string) {
  const m = block.match(new RegExp(`^${name}(;[^:\\n]*)?:(.*)$`, "m"))
  return m ? { params: m[1] ?? "", value: m[2].trim() } : null
}

const unescape = (s: string) => s.replace(/\\n/gi, " ").replace(/\\([,;\\])/g, "$1")

function parseDate(value: string) {
  const m = value.match(/^(\d{4})(\d{2})(\d{2})T(\d{2})(\d{2})(\d{2})(Z?)$/)
  if (!m) return null
  const [, y, mo, d, h, mi, s] = m
  const z = m[7]
  const utc = Date.UTC(+y, +mo - 1, +d, +h, +mi, +s)
  // "Z" is a real UTC instant; otherwise the time is already local to the event (Europe/London).
  const tz = z ? "Europe/London" : "UTC"
  return { start: utc, tz }
}

export default async () => {
  try {
    const res = await fetch(FEED)
    if (!res.ok) throw new Error(`Meetup returned ${res.status}`)
    const text = (await res.text()).replace(/\r?\n[ \t]/g, "") // unfold long lines

    const now = Date.now() - 3 * 3600_000
    const events: Event[] = []
    for (const block of text.split("BEGIN:VEVENT").slice(1)) {
      const dt = prop(block, "DTSTART")
      const date = dt && parseDate(dt.value)
      if (!date || date.start < now) continue
      events.push({
        title: unescape(prop(block, "SUMMARY")?.value ?? "Event"),
        start: date.start,
        when: new Intl.DateTimeFormat("en-GB", {
          weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone: date.tz,
        }).format(date.start).replace(" at ", " · "),
        location: unescape(prop(block, "LOCATION")?.value ?? ""),
        url: prop(block, "URL")?.value ?? "https://www.meetup.com/dotnetedinburgh/",
      })
    }
    events.sort((a, b) => a.start - b.start)

    return Response.json(events.slice(0, 6), {
      // Function responses ignore netlify.toml headers, so set caching here: cache at the edge for 1h.
      headers: { "Cache-Control": "public, max-age=0, s-maxage=3600, stale-while-revalidate=86400" },
    })
  } catch (err) {
    console.error(err)
    return Response.json({ error: "Could not load events" }, { status: 502 })
  }
}

export const config: Config = { path: "/api/events" }
