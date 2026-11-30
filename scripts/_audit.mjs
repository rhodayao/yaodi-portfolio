import { chromium } from 'playwright-core'
const b = await chromium.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: true, args: ['--no-sandbox'] })
const p = await b.newPage({ viewport: { width: 1440, height: 1000 } })
await p.goto('http://127.0.0.1:8790', { waitUntil: 'networkidle' })
await p.waitForTimeout(2200)
await p.evaluate(() => document.querySelectorAll('[data-reveal]').forEach((el) => el.classList.add('is-visible')))

const result = await p.evaluate(() => {
  const parse = (c) => {
    const m = c.match(/rgba?\(([^)]+)\)/)
    if (!m) return null
    const parts = m[1].split(',').map((n) => parseFloat(n))
    return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 }
  }
  const lum = ({ r, g, b }) => {
    const f = (v) => {
      v /= 255
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4)
    }
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
  }
  const bgOf = (el) => {
    let node = el
    while (node) {
      const c = parse(getComputedStyle(node).backgroundColor)
      if (c && c.a > 0.85) return c
      node = node.parentElement
    }
    return { r: 16, g: 19, b: 16, a: 1 }
  }
  const ratio = (a, b) => {
    const l1 = lum(a), l2 = lum(b)
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
  }
  const targets = [
    '.about-paragraphs p', '.skill-group li', '.skill-group-head span',
    '.timeline-summary', '.timeline-highlights li', '.timeline-title strong',
    '.principle p', '.about-lede', '.timeline-title span', '.timeline-period', '.timeline-tags i', '.experience-foot p', '.about-now p', '.about-now-role', '.skill-group-head small', '.skills-head',
  ]
  const rows = []
  for (const sel of targets) {
    const el = document.querySelector(sel)
    if (!el) continue
    const cs = getComputedStyle(el)
    const fg = parse(cs.color)
    const bg = bgOf(el)
    rows.push({
      sel,
      font: cs.fontSize,
      color: cs.color,
      bg: `rgb(${bg.r},${bg.g},${bg.b})`,
      contrast: +ratio(fg, bg).toFixed(2),
    })
  }
  const overflow = []
  for (const sel of ['.about-grid', '.skills-grid', '.timeline', '.skill-group ul', '.timeline-detail-inner']) {
    const el = document.querySelector(sel)
    if (el && el.scrollWidth > el.clientWidth + 1) overflow.push({ sel, sw: el.scrollWidth, cw: el.clientWidth })
  }
  return { rows, overflow }
})
console.log(JSON.stringify(result, null, 2))
await b.close()
