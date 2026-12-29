// Downloads the exact Google Fonts used in project/app/layout.tsx (8 at a time)
// and writes font-responses.json for NEXT_FONT_GOOGLE_MOCKED_RESPONSES.
const fs = require('fs'), path = require('path')
const g = path.join(__dirname, '../project/node_modules/next/dist/compiled/@next/font/dist/google/')
const { getFontAxes } = require(g + 'get-font-axes.js')
const { getGoogleFontsUrl } = require(g + 'get-google-fonts-url.js')
const UA = { 'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/104.0.0.0 Safari/537.36' }
const FONTS = [['Black Han Sans', ['400']], ['IBM Plex Sans KR', ['400', '500', '700']], ['IBM Plex Mono', ['400', '600']]]
const dir = path.join(__dirname, 'fonts')
async function get(url) {
  for (let i = 0; ; i++) {
    try {
      const r = await fetch(url, { headers: UA, signal: AbortSignal.timeout(15000) })
      if (!r.ok) throw new Error(r.status + ' ' + url)
      return Buffer.from(await r.arrayBuffer())
    } catch (e) { if (i >= 3) throw e }
  }
}
;(async () => {
  fs.mkdirSync(dir, { recursive: true })
  const css = {}, urls = new Set()
  for (const [family, weights] of FONTS) {
    const u = getGoogleFontsUrl(family, getFontAxes(family, weights, ['normal']), 'swap')
    css[u] = (await get(u)).toString()
    for (const m of css[u].matchAll(/url\((https:[^)]+)\)/g)) urls.add(m[1])
  }
  const local = u => path.join(dir, u.split('/s/')[1].replace(/\//g, '_'))
  const queue = [...urls]
  await Promise.all(Array.from({ length: 8 }, async () => {
    for (let u; (u = queue.pop()); ) if (!fs.existsSync(local(u))) fs.writeFileSync(local(u), await get(u))
  }))
  // Next only reads local files whose path starts with "/", so drop the drive letter.
  for (const k in css) css[k] = css[k].replace(/url\((https:[^)]+)\)/g, (_, u) => `url(${local(u).replace(/\\/g, '/').replace(/^[A-Za-z]:/, '')})`)
  fs.writeFileSync(path.join(__dirname, 'font-responses.json'), JSON.stringify(css))
  console.log(Object.keys(css).join('\n') + `\n${urls.size} font files ready`)
})().catch(e => { console.error(e); process.exit(1) })
