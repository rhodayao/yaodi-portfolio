import { chromium } from 'playwright-core'
const browser = await chromium.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: true,
  args: ['--no-sandbox'],
})
const results = []
for (const width of [1440, 1024, 768, 390]) {
  const page = await browser.newPage({ viewport: { width, height: 1000 } })
  await page.goto('http://127.0.0.1:8790', { waitUntil: 'networkidle' })
  await page.waitForTimeout(2400)
  await page.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible')))
  await page.locator('.timeline-trigger').nth(1).click()
  await page.waitForTimeout(500)
  const data = await page.evaluate(() => {
    const docOverflow = document.documentElement.scrollWidth - innerWidth
    const clipped = []
    const selectors = '.about-paragraphs p, .skill-group li, .timeline-summary, .timeline-highlights li, .timeline-title strong, .timeline-period, .experience-foot p'
    for (const el of document.querySelectorAll(selectors)) {
      const rect = el.getBoundingClientRect()
      if (el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1 || rect.right > innerWidth + 1) {
        clipped.push({ text: el.textContent.slice(0, 50), sw: el.scrollWidth, cw: el.clientWidth, sh: el.scrollHeight, ch: el.clientHeight, right: rect.right })
      }
    }
    return { docOverflow, clipped, skillCount: document.querySelectorAll('.skill-group li').length, experienceCount: document.querySelectorAll('.timeline-item').length }
  })
  results.push({ width, ...data })
  await page.close()
}
console.log(JSON.stringify(results, null, 2))
await browser.close()
