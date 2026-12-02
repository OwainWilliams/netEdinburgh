import type { Config } from "@netlify/functions"

// Calls a Netlify build hook so the site rebuilds nightly and refreshes the blog list.
export default async () => {
  const hook = Netlify.env.get("BUILD_HOOK_URL")
  if (!hook) {
    console.error("BUILD_HOOK_URL is not set")
    return
  }
  const res = await fetch(hook, { method: "POST" })
  console.log(`Build hook responded ${res.status}`)
}

// 3 AM UTC every day (cron is always UTC).
export const config: Config = { schedule: "0 3 * * *" }
