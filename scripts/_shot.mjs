import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] })
const out = '../.preview/site'
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
const errors = []
p.on('pageerror', (e) => errors.push(e.message))
p.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
await p.goto('http://127.0.0.1:8790', { waitUntil: 'networkidle' })
await p.waitForTimeout(2500)
await p.addStyleTag({ content: '.cursor-layer{display:none!important}' })
await p.mouse.move(2, 2)
await p.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible')))
for (const [name, id] of [['about', '#about'], ['skills', '.skills-block'], ['exp', '#experience']]) {
  await p.evaluate((sel) => {
    const el = document.querySelector(sel)
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 80)
  }, id)
  await p.waitForTimeout(600)
  await p.screenshot({ path: `${out}/new-${name}.png` })
}
// overflow check
const info = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }))
const m = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true })
await m.goto('http://127.0.0.1:8790', { waitUntil: 'networkidle' })
await m.waitForTimeout(2400)
await m.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible')))
for (const [name, sel] of [['about', '#about'], ['skills', '.skills-block'], ['exp', '#experience']]) {
  await m.evaluate((s) => {
    const el = document.querySelector(s)
    window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - 70)
  }, sel)
  await m.waitForTimeout(500)
  await m.screenshot({ path: `${out}/new-m-${name}.png` })
}
const minfo = await m.evaluate(() => ({ sw: document.documentElement.scrollWidth, w: window.innerWidth }))
console.log('desktop', info, 'mobile', minfo)
console.log(errors.length ? errors.join('\n') : 'No console/page errors')
await b.close()
