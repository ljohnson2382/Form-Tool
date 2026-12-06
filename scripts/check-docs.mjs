// Checks that what the hand-written documentation points at exists in the code, so a rename or removal that leaves a stale reference fails the pull request.
//   node scripts/check-docs.mjs            checks this repository (what CI runs)
//   node scripts/check-docs.mjs --deep     also looks in a sibling ../NexusOS checkout for names that live there (run locally)
// Checked: relative links, file and folder paths in `backticks`, and code names in `backticks` (functions, components, constants).
// Not checked: prose, line numbers, vault notes, other repositories when --deep is not given.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('..', import.meta.url))
const deep = process.argv.includes('--deep')
const SKIP = new Set(['node_modules', 'dist', '.git', '.test-dist', '.expo', 'build', 'coverage', 'reference'])
const walk = (dir, match) =>
  existsSync(join(root, dir))
    ? readdirSync(join(root, dir)).sort().flatMap((name) => {
        const path = join(dir, name)
        if (SKIP.has(name)) return []
        return statSync(join(root, path)).isDirectory() ? walk(path, match) : match.test(name) ? [path] : []
      })
    : []
const read = (p) => readFileSync(join(root, p), 'utf8')

// Documents that are checked: the entry points and the hand-written pages. Generated pages and dated planning documents are not.
const IGNORE_DOCS = /^docs\/(reference|design|ui-standard\.md|build-plan\.md|multi-use-plan\.md|security-audit|mcp|agents|flex-consumption|publicApiOrigin|nexusos-platform-gaps|social-channels)/
// A repository can list further documents to leave out (dated records written about another system) in scripts/check-docs.ignore, one pattern per line.
const ignoreLines = existsSync(join(root, 'scripts/check-docs.ignore')) ? read('scripts/check-docs.ignore').split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('#')) : []
// `token: admin/` leaves one named reference alone (for example a URL prefix that is not a folder); any other line is a pattern for a document to skip.
const ignoredTokens = new Set(ignoreLines.filter((l) => l.startsWith('token:')).map((l) => l.slice(6).trim()))
const extraIgnore = ignoreLines.filter((l) => !l.startsWith('token:')).map((l) => new RegExp(l))
const docs = ['README.md', 'AGENTS.md', ...walk('docs', /\.md$/)].filter((f) => existsSync(join(root, f)) && !IGNORE_DOCS.test(f) && !extraIgnore.some((r) => r.test(f)))

// Where a path written in a document may be rooted.
const BASES = ['', 'src/', 'mobile/', 'mobile/src/', 'api/', 'api/src/', 'api/src/lib/', 'api/src/functions/', 'docs/', 'tests/', 'test/', 'harness/', 'scripts/', 'infra/', '.github/workflows/', 'src/lib/', 'src/editor/', 'src/screens/', 'src/components/', 'src/services/', 'src/domain/', 'src/ui-kit/', 'web/', 'web/src/', 'web/src/screens/', 'web/src/components/', 'web/src/services/', 'web/src/theme/', 'web/src/lib/', 'web/src/screens/announcements/']
const OTHER = deep ? [process.env.NEXUSOS_DIR || join(root, '..', 'NexusOS')] : []
// A file named without its folder (`CollabClient.ts`) is fine when exactly one file here has that name, or several do and the document does not say which.
const allFiles = (base) => {
  const out = []
  const go = (dir) => { for (const n of readdirSync(join(base, dir))) { if (SKIP.has(n) || n.startsWith('.') && n !== '.github') continue; const rel = join(dir, n); statSync(join(base, rel)).isDirectory() ? go(rel) : out.push(rel) } }
  go('')
  return out
}
const names = new Set([...allFiles(root), ...OTHER.flatMap((o) => existsSync(o) ? allFiles(o) : [])].map((f) => f.split('/').pop()))
const stems = new Set([...names].map((n) => n.replace(/\.(test\.)?[a-z]+$/, '').replace(/\.test$/, '')))
const exists = (rel) => (!rel.includes('/') && names.has(rel)) || BASES.some((b) => existsSync(join(root, b, rel))) || OTHER.some((o) => BASES.some((b) => existsSync(join(o, b, rel))))

// Everything searchable for a code name: source, tests, scripts, config.
const codeFiles = [...walk('src', /\.(tsx?|jsx?|css|mjs)$/), ...walk('content', /\.(m?js)$/), ...walk('web/src', /\.(tsx?|css)$/), ...walk('api/test', /\.ts$/), ...walk('mobile/src', /\.(tsx?|mjs)$/), ...walk('mobile', /^App\.tsx$/), ...walk('test', /\.(tsx?|mjs)$/), ...walk('tests', /\.(tsx?|mjs)$/), ...walk('harness', /\.(tsx?|mjs)$/), ...walk('scripts', /\.mjs$/), ...walk('api/src', /\.(tsx?|jsx?|mjs|cjs)$/), ...walk('api/test-support', /\.(jsx?|mjs|ts)$/), ...walk('schemas', /\.json$/), ...walk('blueprints', /\.json$/), ...walk('infra', /\.(sql|bicep)$/), ...walk('.github/workflows', /\.ya?ml$/), 'vite.config.ts', 'package.json'].filter((f) => existsSync(join(root, f)))
// Names are searched in every code and configuration file in the repository (not only the usual source folders), skipping lock files and very large files.
const everyCodeFile = walk('', /\.(tsx?|jsx?|mjs|cjs|css|json|sql|bicep|ya?ml|py|sh|ps1|liquid)$/).filter((f) => !/(^|\/)package-lock\.json$/.test(f) && statSync(join(root, f)).size < 2_000_000)
let corpus = [...new Set([...codeFiles, ...everyCodeFile])].map(read).join('\n')
if (OTHER.length) {
  const walkAt = (base, dir, match) => (existsSync(join(base, dir)) ? readdirSync(join(base, dir)).flatMap((n) => (SKIP.has(n) ? [] : statSync(join(base, dir, n)).isDirectory() ? walkAt(base, join(dir, n), match) : match.test(n) ? [join(base, dir, n)] : [])) : [])
  for (const o of OTHER) corpus += '\n' + [...walkAt(o, 'api/src', /\.ts$/), ...walkAt(o, 'src', /\.tsx?$/), ...walkAt(o, 'infra', /\.(sql|bicep)$/)].map((f) => readFileSync(f, 'utf8')).join('\n')
}
const has = (name) => stems.has(name) ||  new RegExp(`(^|[^A-Za-z0-9_$])${name.replace(/[$]/g, '\\$')}([^A-Za-z0-9_$]|$)`).test(corpus)

// Words that look like code names but are product, brand or plain terms.
const OK_WORDS = new Set(['NexusOS', 'DocsOS', 'CustomerOS', 'ResourceOS', 'FinanceOS', 'ProjectOS', 'KnowledgeOS', 'SecurityOS', 'ServiceOS', 'MarketingOS', 'FlowOS', 'NexusAgent', 'NexusAgents', 'NexusConsole', 'NexusPortal', 'GitHub', 'TypeScript', 'JavaScript', 'Node', 'Azure', 'Entra', 'Stripe', 'Mercury', 'Finch', 'Yjs', 'MCP', 'PKCE', 'Expo', 'React', 'Vite', 'MSAL', 'Microsoft', 'LocalStorage', 'ContentEditable', 'IMAP', 'SMTP', 'OCR', 'ZIP', 'XML', 'HTML', 'PDF', 'SVG', 'CSS', 'JSON', 'CSV', 'UTC', 'API', 'SQL', 'KnowledgeBase', 'PubSub', 'WebPubSub', 'ModuleFederation', 'BlobOS', 'DataTable', 'PageHeader', 'DataCard', 'ErrorModal'])
const problems = []
const note = (file, kind, what) => problems.push(`${file}: ${kind}: ${what}`)

for (const f of docs) {
  const text = read(f)
  for (const m of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
    const l = m[1]
    if (/^(https?:|mailto:)/.test(l)) continue
    const dir = f.includes('/') ? f.slice(0, f.lastIndexOf('/')) : ''
    if (!existsSync(join(root, dir, l))) note(f, 'broken link', l)
  }
  const lineOf = (index) => text.slice(text.lastIndexOf('\n', index) + 1, text.indexOf('\n', index) === -1 ? undefined : text.indexOf('\n', index))
  for (const m of text.matchAll(/`([^`\n]+)`/g)) {
    // A line that says the thing is in the NexusOS repository is checked only with --deep (CI has no copy of that repository).
    if (!deep && /NexusOS/.test(lineOf(m.index)) && !/^`?(src|test|tests)/.test(m[1])) continue
    // A line about the vault (planning notes), another repository, or something removed describes what is not here.
    const before = text.lastIndexOf('\n', text.lastIndexOf('\n', m.index) - 1)
    const context = text.slice(before + 1, m.index) + lineOf(m.index)
    const MODULES = /\b(DocsOS|CustomerOS|ResourceOS|FinanceOS|ProjectOS|KnowledgeOS|SecurityOS|ServiceOS|NexusConsole|NexusPortal)\b/
    const aboutElsewhere = /\bvault\b/i.test(context) || /retired|removed|no longer|deleted|replaced/i.test(lineOf(m.index)) || (MODULES.test(lineOf(m.index)) && !m[1].includes('/'))
    if (aboutElsewhere) continue
    let t = m[1].trim()
    if (ignoredTokens.has(t)) continue
    if (/\s/.test(t) && !/^[\w./@-]+\([^)]*\)$/.test(t)) continue
    t = t.replace(/:\d+(-\d+)?$/, '').replace(/\(.*\)$/, '')
    if (!t) continue
    // A file or folder path.
    if (/^[\w./@{}$-]+\.(tsx?|mjs|js|json|md|ya?ml|sql|bicep|css|html|png)$/.test(t) || (/^[\w./@-]+\/$/.test(t) && t.includes('/'))) {
      if (/^(https?:|\/api\/|\.\.?\/|~)/.test(t) || t.includes('{') || t.startsWith('.env') || /^(index|App|main)\.(tsx?)$/.test(t) && false) continue
      const rel = t.replace(/\/$/, '')
      if (!exists(rel) && !(t.endsWith('/') && BASES.some((b) => existsSync(join(root, b, rel))))) {
        // `dist/`, build outputs and other repositories are expected.
        if (/^(dist|node_modules|\.test-dist|public|\.env\.local|\.claude)\b|remoteEntry\.js$/.test(rel)) continue
        if (!deep && !existsSync(join(root, 'api/src')) && /^(api|infra)\//.test(rel)) continue
        note(f, 'missing path', t)
      }
      continue
    }
    // A code name: camelCase or PascalCase with a capital, optionally dotted, no punctuation.
    if (/^[A-Za-z_$][\w$]*(\.[A-Za-z_$][\w$]*)*$/.test(t) && /[a-z]/.test(t) && /[A-Z]/.test(t.slice(1)) || /^[A-Z][A-Za-z0-9]+$/.test(t) && /[a-z]/.test(t) && t.length > 5) {
      const base = t.split('.').pop()
      if (OK_WORDS.has(t) || OK_WORDS.has(base)) continue
      if (!deep && !has(base)) { note(f, 'name not found in this repository', t); continue }
      if (deep && !has(base)) note(f, 'name not found', t)
    }
  }
}
const check = problems.length
if (check) {
  console.error(problems.join('\n'))
  console.error(`\n${check} reference${check > 1 ? 's' : ''} in the documentation do not match the code. Fix the document or the code in the same pull request.`)
  process.exit(1)
}
console.log(`Documentation references resolve: ${docs.length} files checked${deep ? ' (deep)' : ''}`)
