// Runs on every verified Netlify Forms submission and posts it to Slack
// through an incoming webhook (SLACK_WEBHOOK_URL).

type FormEvent = { data?: Record<string, unknown> }

const SKIP = new Set(["subject", "bot-field", "form-name", "ip", "user_agent", "referrer"])

// Slack needs these three characters escaped in message text.
const escape = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
const clip = (s: string, n = 600) => (s.length > n ? s.slice(0, n) + "…" : s)
const label = (key: string) => key.replace(/[_-]+/g, " ").replace(/^./, (c) => c.toUpperCase())

// The event doesn't tell us which form it was, so work it out from the fields.
function titleFor(data: Record<string, unknown>) {
  if ("talk_title" in data) return "🎤 New speaker proposal"
  if ("organisation" in data) return "🏢 New venue offer"
  return "✉️ New contact message"
}

export default {
  async formSubmitted(event: FormEvent) {
    const webhook = Netlify.env.get("SLACK_WEBHOOK_URL")
    if (!webhook) {
      console.error("SLACK_WEBHOOK_URL is not set")
      return
    }

    const data = event.data ?? {}
    const lines = Object.entries(data)
      .filter(([key, value]) => !SKIP.has(key) && String(value ?? "").trim() !== "")
      .map(([key, value]) => `*${label(key)}:* ${escape(clip(String(value)))}`)

    const text = `*${titleFor(data)}*\n${lines.join("\n")}`
    const res = await fetch(webhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text }),
    })
    if (!res.ok) console.error(`Slack responded ${res.status}`)
  },
}
