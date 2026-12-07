#!/usr/bin/env node
/**
 * Gera a logo e todos os ícones do app a partir do desenho abaixo (a fonte da verdade):
 *
 * - public/logo.svg: a logo (favicon SVG e marca do menu);
 * - favicon.ico (16, 32 e 48), favicon-16x16/32x32.png, icon-96x96.png (atalhos do manifesto);
 * - android-chrome-192x192/512x512.png (ícones "any" do manifesto, com os cantos arredondados);
 * - apple-touch-icon.png (180, quadrado cheio: o iOS arredonda e pinta de preto o transparente);
 * - maskable-icon-512x512.png (quadrado cheio, desenho a 80% para caber na zona segura);
 * - splash/iphone-*-{light,dark}.png (telas de abertura do iPhone, as de index.html).
 *
 * Sem dependências: as imagens saem de screenshots do Chrome sem janela (`--headless`), que já
 * desenha SVG com gradiente e fundo transparente. Defina CHROME com o caminho do navegador se ele
 * não estiver no lugar padrão.
 *
 *   node scripts/gen-icons.mjs
 */
import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const PUBLIC = fileURLToPath(new URL('../public/', import.meta.url))

const CHROME_PATHS = [
  process.env.CHROME,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
]
const CHROME = CHROME_PATHS.find((path) => path && existsSync(path))
if (!CHROME) {
  console.error('Chrome não encontrado: defina CHROME com o caminho do executável.')
  process.exit(1)
}

/** Cores do app (src/plugins/vuetify.ts): vermelho do tema e fundos claro e escuro. */
const RED_LIGHT = '#f05252'
const RED_DARK = '#b91c1c'
const BACKGROUND = { light: '#f6f6f8', dark: '#121212' }

const DEFS = `<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${RED_LIGHT}"/>
      <stop offset="1" stop-color="${RED_DARK}"/>
    </linearGradient>
    <radialGradient id="lens" cx="0.38" cy="0.34" r="0.75">
      <stop offset="0" stop-color="#7dd3fc"/>
      <stop offset="0.55" stop-color="#3b82f6"/>
      <stop offset="1" stop-color="#1e3a8a"/>
    </radialGradient>
  </defs>`

/**
 * O desenho, numa área de 512: um "P" branco cuja barriga é a lente azul de um aparelho de
 * consulta, com um brilho amarelo de "descoberta" no canto.
 */
const GLYPH = `<path fill="#fff" d="M162 104H260A114 114 0 0 1 260 332H214V384A24 24 0 0 1 190 408H162A24 24 0 0 1 138 384V128A24 24 0 0 1 162 104Z"/>
    <circle cx="260" cy="218" r="52" fill="url(#lens)" stroke="#1e3a8a" stroke-width="5"/>
    <circle cx="244" cy="200" r="14" fill="#fff" opacity="0.9"/>
    <path fill="#fde047" d="M400 84Q405 116 432 121Q405 126 400 158Q395 126 368 121Q395 116 400 84Z"/>`

/** Fundo com os cantos arredondados (logo e ícones "any") ou quadrado cheio (iOS e maskable). */
function svg({ rounded = true, scale = 1 } = {}) {
  const background = rounded
    ? '<rect width="512" height="512" rx="112" fill="url(#bg)"/>'
    : '<rect width="512" height="512" fill="url(#bg)"/>'
  const glyph =
    scale === 1
      ? GLYPH
      : `<g transform="translate(256 256) scale(${scale}) translate(-256 -256)">${GLYPH}</g>`
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  ${DEFS}
  ${background}
  ${glyph}
</svg>
`
}

const work = mkdtempSync(join(tmpdir(), 'pokeinfo-icons-'))

/**
 * Screenshot de um HTML no Chrome sem janela, com fundo transparente. A janela tem largura mínima
 * (~500 px): a página fixa o próprio tamanho e a captura recorta o canto de cima à esquerda.
 */
function shot(html, width, height, scaleFactor, out) {
  const page = join(work, 'page.html')
  writeFileSync(page, html)
  execFileSync(
    CHROME,
    [
      '--headless',
      '--disable-gpu',
      '--hide-scrollbars',
      '--default-background-color=00000000',
      `--force-device-scale-factor=${scaleFactor}`,
      `--window-size=${width},${height}`,
      `--screenshot=${out}`,
      `file://${page}`,
    ],
    { stdio: 'ignore' },
  )
}

function iconPng(source, size, out) {
  const html = `<!doctype html><style>html,body{margin:0;background:transparent}img{display:block;width:${size}px;height:${size}px}</style><img src="data:image/svg+xml;base64,${Buffer.from(source).toString('base64')}">`
  shot(html, size, size, 1, out)
}

/** .ico com PNGs dentro (aceito por todos os navegadores atuais). */
function writeIco(pngs, out) {
  const header = Buffer.alloc(6 + pngs.length * 16)
  header.writeUInt16LE(0, 0)
  header.writeUInt16LE(1, 2)
  header.writeUInt16LE(pngs.length, 4)
  let offset = header.length
  pngs.forEach(({ size, data }, index) => {
    const entry = 6 + index * 16
    header.writeUInt8(size >= 256 ? 0 : size, entry)
    header.writeUInt8(size >= 256 ? 0 : size, entry + 1)
    header.writeUInt16LE(1, entry + 4)
    header.writeUInt16LE(32, entry + 6)
    header.writeUInt32LE(data.length, entry + 8)
    header.writeUInt32LE(offset, entry + 12)
    offset += data.length
  })
  writeFileSync(out, Buffer.concat([header, ...pngs.map((png) => png.data)]))
}

const logo = svg()
writeFileSync(join(PUBLIC, 'logo.svg'), logo)

for (const size of [16, 32]) iconPng(logo, size, join(PUBLIC, `favicon-${size}x${size}.png`))
iconPng(logo, 96, join(PUBLIC, 'icon-96x96.png'))
iconPng(logo, 192, join(PUBLIC, 'android-chrome-192x192.png'))
iconPng(logo, 512, join(PUBLIC, 'android-chrome-512x512.png'))
iconPng(svg({ rounded: false }), 180, join(PUBLIC, 'apple-touch-icon.png'))
iconPng(svg({ rounded: false, scale: 0.8 }), 512, join(PUBLIC, 'maskable-icon-512x512.png'))

const ico = [16, 32, 48].map((size) => {
  const out = join(work, `ico-${size}.png`)
  iconPng(logo, size, out)
  return { size, data: readFileSync(out) }
})
writeIco(ico, join(PUBLIC, 'favicon.ico'))

/** Telas de abertura: largura x altura em pontos e a densidade, como nos nomes de index.html. */
const SPLASH = [
  [375, 667, 2],
  [375, 812, 3],
  [390, 844, 3],
  [393, 852, 3],
  [402, 874, 3],
  [414, 896, 2],
  [414, 896, 3],
  [428, 926, 3],
  [430, 932, 3],
  [440, 956, 3],
]
const logoData = `data:image/svg+xml;base64,${Buffer.from(logo).toString('base64')}`
for (const [width, height, density] of SPLASH) {
  for (const theme of /** @type {const} */ (['light', 'dark'])) {
    const text = theme === 'light' ? '#1f1f23' : '#f2f2f4'
    const html = `<!doctype html><style>
      html,body{margin:0;background:${BACKGROUND[theme]}}
      body{width:${width}px;height:${height}px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:20px;
        font:700 28px/1 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;color:${text};
        letter-spacing:-0.01em}
      img{width:120px;height:120px;filter:drop-shadow(0 6px 16px rgba(185,28,28,.28))}
    </style><img src="${logoData}"><div>PokeInfo</div>`
    shot(
      html,
      width,
      height,
      density,
      join(PUBLIC, 'splash', `iphone-${width}x${height}@${density}x-${theme}.png`),
    )
  }
}

rmSync(work, { recursive: true, force: true })
console.log('Logo, ícones e telas de abertura gerados em public/.')
