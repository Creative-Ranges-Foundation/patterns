import { execFileSync } from 'node:child_process'
import { mkdirSync, mkdtempSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { catalogue } from '../catalogue/index.js'

const waveOnly = process.argv[2] === 'wave12'
const out = resolve('out')
mkdirSync(out, { recursive: true })
const staging = mkdtempSync(join(out, '.review-'))
try {
  const packs = waveOnly ? ['wave12'] : ['pilot', 'added', ...Array.from({ length: 12 }, (_, i) => 'wave' + (i + 1))]
  for (const pack of packs)
    execFileSync(process.execPath, ['scripts/pilot-pack.js', pack, join(staging, pack)], { stdio: 'inherit' })
  if (!waveOnly) {
    const groups = Map.groupBy(catalogue, row => row.instruments[0])
    const lines = ['# Teacher checklist', '', 'Check the stated skill, level, written reference and sounding result.', '']
    for (const [instrument, rows] of [...groups].sort(([a], [b]) => a.localeCompare(b))) {
      lines.push('## ' + instrument, '')
      for (const row of rows) {
        const family = row.example.split('/')[0]
        const pack = family === 'wave1' ? 'added' : row.example.includes('/') ? family : 'pilot'
        lines.push(`- [ ] [${row.id} · ${row.name}](${pack}/${row.id}-${row.slug}/) · ${row.objective}`)
      }
      lines.push('')
    }
    writeFileSync(join(staging, 'teacher-checklist.md'), lines.join('\n'))
  }
  const zip = join(staging, 'pack.zip')
  execFileSync('python3', ['-m', 'zipfile', '-c', zip, ...packs, ...(!waveOnly ? ['teacher-checklist.md'] : [])], { cwd: staging })
  const target = join(out, waveOnly ? 'wave-12.zip' : 'patterns-teacher-review.zip')
  renameSync(zip, target)
  console.log(target)
} finally {
  rmSync(staging, { recursive: true, force: true })
}
