/** Leitura de wikitext da Bulbapedia, compartilhada pelos geradores (gen-trainers, gen-locations). */

/** Lê o template que começa em `start` ("{{"): nome, parâmetros e onde termina. */
export function readTemplate(text, start) {
  let depth = 0
  let links = 0
  let current = ''
  const parts = []
  let i = start
  for (; i < text.length; i++) {
    const two = text.slice(i, i + 2)
    if (two === '{{') {
      depth++
      if (depth > 1) current += two
      i++
    } else if (two === '}}') {
      depth--
      if (depth === 0) {
        parts.push(current)
        i += 2
        break
      }
      current += two
      i++
    } else if (two === '[[' || two === ']]') {
      links += two === '[[' ? 1 : -1
      current += two
      i++
    } else if (text[i] === '|' && depth === 1 && links === 0) {
      parts.push(current)
      current = ''
    } else {
      current += text[i]
    }
  }
  const name = parts.shift().trim()
  const params = {}
  parts.forEach((part, index) => {
    const eq = part.indexOf('=')
    if (eq < 0) params[index + 1] = part.trim()
    else params[part.slice(0, eq).trim()] = part.slice(eq + 1).trim()
  })
  return { name, params, end: i }
}
