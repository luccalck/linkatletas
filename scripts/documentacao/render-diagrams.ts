import { createHash } from 'node:crypto'
import { readFile, readdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import { chromium } from '@playwright/test'

const root = 'docs/diagramas'
const sources = (await readdir(root)).filter((name) => /\.(mmd|puml)$/.test(name)).sort()
const hash = (data: Buffer | string) => createHash('sha256').update(data).digest('hex')
const textHash = (text: string) => hash(text.replaceAll('\r\n', '\n'))
const browser = await chromium.launch()
const diagrams = []
try {
  for (const source of sources) {
    const name = path.parse(source).name
    const svgFile = `${name}.svg`
    const pngFile = `${name}.png`
    const svg = await readFile(path.join(root, svgFile), 'utf8')
    const viewBox = svg.match(/\bviewBox="([^"]+)"/)?.[1].split(/[\s,]+/).map(Number)
    if (!viewBox || viewBox.length !== 4 || viewBox.slice(2).some((n) => !Number.isFinite(n) || n <= 0))
      throw new Error(`viewBox invalido: ${svgFile}`)
    const width = Math.ceil(viewBox[2]), height = Math.ceil(viewBox[3])
    const page = await browser.newPage({
      viewport: { width: width + 8, height: height + 8 },
      deviceScaleFactor: Math.max(width, height) > 3000 ? 1 : 2,
    })
    try {
      await page.goto(pathToFileURL(path.resolve(root, svgFile)).href)
      await page.evaluate('document.fonts.ready.then(() => undefined)')
      const image = await page.locator('svg').first().screenshot({ path: path.join(root, pngFile) })
      diagrams.push({
        source,
        sourceSha256: textHash(await readFile(path.join(root, source), 'utf8')),
        svg: svgFile,
        svgSha256: textHash(svg),
        png: pngFile,
        pngSha256: hash(image),
      })
    } finally {
      await page.close()
    }
  }
} finally {
  await browser.close()
}
const mermaidConfigSha256 = textHash(await readFile(path.join(root, 'mermaid.json'), 'utf8'))
await writeFile(path.join(root, 'manifesto.json'), JSON.stringify({ mermaidConfigSha256, diagrams }, null, 2) + '\n')
