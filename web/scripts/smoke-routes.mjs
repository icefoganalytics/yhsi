// Route smoke crawl: loads every route of the running web app and reports console errors, page
// errors, failed API calls, and routes that render nothing.
//
// Usage (from web/, with `dev up` running):
//   SMOKE_COOKIE="$(dev api npx ts-node -r tsconfig-paths/register bin/dev-session-cookie.ts | tail -1)" \
//     node scripts/smoke-routes.mjs
//
// Environment:
//   SMOKE_COOKIE  required; `appSession=...` for a signed-in user (see api/bin/dev-session-cookie.ts)
//   SMOKE_BASE_URL  default http://localhost:8080
//   SMOKE_PARAMS  JSON map of route param name to value, e.g. {"id":"1","name":"CSW-1"}; routes with
//                 params that have no value here are skipped
//   SMOKE_ONLY  regular expression; only crawl matching route paths
//   CHROME_PATH  default /usr/bin/google-chrome-stable
import puppeteer from "puppeteer-core"

const baseUrl = process.env.SMOKE_BASE_URL || "http://localhost:8080"
const cookie = process.env.SMOKE_COOKIE
const params = JSON.parse(process.env.SMOKE_PARAMS || "{}")
const only = process.env.SMOKE_ONLY ? new RegExp(process.env.SMOKE_ONLY) : null
const settleMs = 1500

if (!cookie?.startsWith("appSession=")) {
  console.error("SMOKE_COOKIE must be an appSession=... cookie; see api/bin/dev-session-cookie.ts")
  process.exit(2)
}

const browser = await puppeteer.launch({
  executablePath: process.env.CHROME_PATH || "/usr/bin/google-chrome-stable",
  args: ["--no-sandbox"],
})

try {
  const page = await browser.newPage()
  await page.setViewport({ width: 1440, height: 900 })
  const [name, ...value] = cookie.split("=")
  await browser.setCookie({ name, value: value.join("="), domain: "localhost", path: "/" })

  let problems = []
  page.on("console", (message) => {
    if (message.type() === "error" || message.type() === "warn") {
      problems.push(`${message.type()}: ${message.text().split("\n")[0]}`)
    }
  })
  page.on("pageerror", (error) => problems.push(`pageerror: ${error.message.split("\n")[0]}`))
  page.on("response", (response) => {
    if (response.status() >= 400) problems.push(`HTTP ${response.status()} ${response.url()}`)
  })

  await page.goto(`${baseUrl}/dashboard`, { waitUntil: "networkidle0" })
  // Vue 3 exposes the app on #app.__vue_app__, Vue 2 exposes the root instance on #app.__vue__.
  const routePaths = await page.evaluate(() => {
    const app = document.querySelector("#app")
    const router =
      app?.__vue_app__?.config.globalProperties.$router ??
      document.querySelector("[data-app], #app")?.__vue__?.$router
    return router.getRoutes().map((route) => route.path)
  })

  const targets = [...new Set(routePaths)]
    .filter((path) => !path.includes("*") && !path.includes("(.*)"))
    .filter((path) => !only || only.test(path))
    .map((path) => {
      const missing = [...path.matchAll(/:(\w+)/g)]
        .map(([, param]) => param)
        .filter((param) => !(param in params))
      return {
        path,
        missing,
        url: path.replace(/:(\w+)\??/g, (_, param) => encodeURIComponent(params[param])),
      }
    })

  let failures = 0
  for (const { path, missing, url } of targets) {
    if (missing.length > 0) {
      console.log(`SKIP ${path} (no SMOKE_PARAMS for ${missing.join(", ")})`)
      continue
    }

    problems = []
    await page
      .goto(`${baseUrl}${url}`, { waitUntil: "networkidle0", timeout: 30000 })
      .catch((error) => {
        problems.push(`navigation: ${error.message}`)
      })
    await new Promise((resolve) => setTimeout(resolve, settleMs))

    const { finalPath, mainText } = await page.evaluate(() => ({
      finalPath: window.location.pathname,
      mainText:
        (document.querySelector("main") ?? document.querySelector("#app"))?.innerText.trim() ?? "",
    }))
    if (mainText.length === 0) problems.push("rendered no content")

    const redirected = finalPath !== url.split("?")[0] ? ` -> ${finalPath}` : ""
    if (problems.length === 0) {
      console.log(`PASS ${url}${redirected}`)
    } else {
      failures += 1
      console.log(`FAIL ${url}${redirected}`)
      for (const problem of [...new Set(problems)]) console.log(`     ${problem}`)
    }
  }

  console.log(`\n${failures} failing route(s) of ${targets.length}`)
  process.exitCode = failures > 0 ? 1 : 0
} finally {
  await browser.close()
}
