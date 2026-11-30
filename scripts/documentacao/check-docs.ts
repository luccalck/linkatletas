import { readFile, readdir, stat, mkdir, writeFile } from 'node:fs/promises'
import { createHash } from 'node:crypto'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import path from 'node:path'
import assert from 'node:assert/strict'
const root = process.cwd(),
  failures: string[] = [],
  checked: string[] = []
const { stdout } = await promisify(execFile)(
  'git',
  ['ls-files', '--cached', '--others', '--exclude-standard', '--', '*.md'],
  { cwd: root },
)
for (const name of new Set(stdout.split(/\r?\n/).filter(Boolean))) {
  const file = path.resolve(root, name)
  let text: string
  try {
    text = await readFile(file, 'utf8')
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') continue
    throw error
  }
  for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)]+)\)/g)) {
    const target = match[1].replace(/^<|>$/g, '').split('#')[0]
    if (!target || /^(https?:|mailto:|app:|codex:)/.test(target)) continue
    const destination = path.resolve(
      path.dirname(file),
      decodeURIComponent(target),
    )
    try {
      await stat(destination)
      checked.push(path.relative(root, destination))
    } catch {
      failures.push(`${path.relative(root, file)} -> ${target}`)
    }
  }
}
const api = JSON.parse(await readFile('docs/api/openapi.json', 'utf8'))
assert(api.openapi.startsWith('3.0'), 'OpenAPI 3.0 exigida.')
for (const endpoint of [
  '/api/auth/native/login',
  '/api/auth/reset-password',
  '/api/media',
  '/api/consultations',
  '/api/reviews',
  '/api/billing/webhook',
  '/api/privacy/export',
])
  assert(api.paths[endpoint], `Endpoint ausente: ${endpoint}`)
assert(
  api.components.securitySchemes.bearerAuth,
  'Autenticação nativa documentada.',
)
const database = JSON.parse(await readFile('docs/evidencias/api/database-schema.json', 'utf8')) as {
  tables: string[]
  columns: Array<{ table_name: string; column_name: string; data_type: string; is_nullable: string }>
  constraints: Array<{ table_name: string; type: string; foreign_table: string | null; columns: string[] }>
}
const diagramRoot = 'docs/diagramas'
const hash = (value: Buffer | string) => createHash('sha256').update(value).digest('hex')
const readDiagram = (name: string) => readFile(path.join(diagramRoot, name), 'utf8')
const textHash = (value: string) => hash(value.replaceAll('\r\n', '\n'))
const manifest = JSON.parse(await readDiagram('manifesto.json')) as {
  mermaidConfigSha256: string
  diagrams: Array<{ source: string; sourceSha256: string; svg: string; svgSha256: string; png: string; pngSha256: string }>
}
const sources = (await readdir(diagramRoot)).filter((name) => /\.(mmd|puml)$/.test(name)).sort()
assert.deepEqual(manifest.diagrams.map((diagram) => diagram.source), sources, 'Manifesto deve listar todas as fontes.')
assert.equal(textHash(await readDiagram('mermaid.json')), manifest.mermaidConfigSha256, 'Configuracao Mermaid desatualizada.')
for (const diagram of manifest.diagrams) {
  const name = path.parse(diagram.source).name
  assert.equal(diagram.svg, `${name}.svg`)
  assert.equal(diagram.png, `${name}.png`)
  assert.equal(textHash(await readDiagram(diagram.source)), diagram.sourceSha256, `Fonte alterada: ${diagram.source}`)
  assert.equal(textHash(await readDiagram(diagram.svg)), diagram.svgSha256, `SVG divergente: ${diagram.svg}`)
  assert.equal(hash(await readFile(path.join(diagramRoot, diagram.png))), diagram.pngSha256, `PNG divergente: ${diagram.png}`)
}
const der = (await readDiagram('der.mmd')).replaceAll('\r\n', '\n')
let diagramColumnsChecked = 0
const expectedRelations = database.constraints.filter((constraint) => constraint.type === 'f').map((fk) => {
  const optional = database.columns.some((col) => col.table_name === fk.table_name && fk.columns.includes(col.column_name) && col.is_nullable === 'YES')
  const unique = database.constraints.some((constraint) => constraint.table_name === fk.table_name && ['p', 'u'].includes(constraint.type) && constraint.columns.length === fk.columns.length && constraint.columns.every((column) => fk.columns.includes(column)))
  return `${fk.foreign_table} ${optional ? 'o|' : '||'}--${unique ? 'o|' : 'o{'} ${fk.table_name} : ${fk.columns.join('_')}`
})
for (const name of ['der.mmd', 'der-resumo.mmd']) {
  const source = name === 'der.mmd' ? der : (await readDiagram(name)).replaceAll('\r\n', '\n')
  const entities = [...source.matchAll(/^  (\w+) \{\n([\s\S]*?)^  \}/gm)]
  const relations = source.split('\n').map((line) => line.trim()).filter((line) => /^\w+ [o|]+--[o|{]+ /.test(line))
  if (name === 'der.mmd') {
    assert.deepEqual(entities.map((entry) => entry[1]).sort(), database.tables.filter((table) => table !== 'schema_migrations').sort())
    assert.deepEqual(relations.sort(), [...expectedRelations].sort(), 'FKs ou cardinalidades divergentes no DER.')
  } else {
    assert(relations.length > 0 && relations.every((line) => expectedRelations.includes(line)), 'Relacao do DER resumido nao confere.')
  }
  for (const [, table, body] of entities) {
    assert(database.tables.includes(table), `Tabela ausente no banco: ${table}`)
    for (const [, type, name, marks] of body.matchAll(/^ +([\w_]+) (\w+)(?: ([A-Z,]+))?$/gm)) {
      const column = database.columns.find((item) => item.table_name === table && item.column_name === name)
      assert(column, `Coluna do DER ausente no banco: ${table}.${name}`)
      assert.equal(type, column.data_type.toLowerCase().replaceAll(' ', '_'), `Tipo divergente: ${table}.${name}`)
      const constraints = database.constraints.filter((item) => item.table_name === table && item.columns.includes(name))
      const keys = [constraints.some((item) => item.type === 'p') ? 'PK' : '', constraints.some((item) => item.type === 'f') ? 'FK' : '', constraints.some((item) => item.type === 'u' && item.columns.length === 1) ? 'UK' : ''].filter(Boolean)
      assert.equal(marks ?? '', keys.join(','), `Chaves divergentes: ${table}.${name}`)
      diagramColumnsChecked++
    }
  }
}
let sequenceCallsChecked = 0
const useCases = await readFile('docs/diagramas/casos-de-uso.puml', 'utf8')
const useCaseIds = [...useCases.matchAll(/usecase "(UC-[\d.]+) /g)].map((match) => match[1])
assert.equal(new Set(useCaseIds).size, useCaseIds.length, 'Identificadores de casos de uso repetidos.')
const useCaseSvg = await readFile('docs/diagramas/casos-de-uso.svg', 'utf8')
for (const id of useCaseIds) assert(useCaseSvg.includes('>' + id + '<'), `Caso de uso ausente na imagem: ${id}`)
const useCaseAssociations = [...useCases.matchAll(/^\w+ -- \w+\s*$/gm)].length
assert.equal([...useCaseSvg.matchAll(/<path class="assoc"/g)].length, useCaseAssociations, 'Associacoes UML ausentes na imagem.')
for (const name of [
  'sequencia-contratacao',
  'sequencia-treino',
  'sequencia-autenticacao',
  'sequencia-cref-manual',
  'sequencia-recuperacao',
  'sequencia-upload-privado',
]) {
  const sequence = await readFile(`docs/diagramas/${name}.mmd`, 'utf8')
  const calls = [...sequence.matchAll(/->>API: (GET|POST|PUT|PATCH|DELETE) (\/[\w/:?-]+)/g)]
  assert(calls.length > 0, `Sequencia sem chamadas verificaveis: ${name}`)
  for (const [, method, route] of calls) {
    const endpoint = '/api' + route.split('?')[0].replace(/:(\w+)/g, '{$1}')
    assert(api.paths[endpoint]?.[method.toLowerCase()], `Chamada de sequência não existe: ${method} ${endpoint}`)
    sequenceCallsChecked++
  }
}
const result = {
  executedAt: new Date().toISOString(),
  relativeLinksChecked: checked.length,
  openapiPaths: Object.keys(api.paths).length,
  brokenLinks: failures,
  diagramColumnsChecked,
  diagramExportsChecked: manifest.diagrams.length * 2,
  sequenceCallsChecked,
  useCasesChecked: useCaseIds.length,
  useCaseAssociations,
  foreignKeysDocumented: database.constraints.filter((c) => c.type === 'f').length,
}
await mkdir('docs/evidencias/documentacao', { recursive: true })
await writeFile(
  'docs/evidencias/documentacao/documentation-check.json',
  JSON.stringify(result, null, 2) + '\n',
)
assert.equal(failures.length, 0, failures.join('\n'))
console.log(JSON.stringify(result, null, 2))
