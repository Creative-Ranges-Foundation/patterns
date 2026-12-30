import { execFileSync } from 'node:child_process'
import { cpSync, mkdirSync, renameSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import Ajv from 'ajv'
import standalone from 'ajv/dist/standalone/index.js'
import { build } from 'vite'
import schema from '../pattern.schema.json' with { type: 'json' }
import manifest from '../player/package.json' with { type: 'json' }

const ajv = new Ajv({ strict: true, code: { source: true, esm: true } })
const compiled = standalone(ajv, ajv.compile(schema))
  .replaceAll(/require\("ajv\/dist\/runtime\/(ucs2length|equal)"\)\.default/g, '$1')
if (compiled.includes('require(')) throw new Error('Standalone validator has an unexpected runtime import')
mkdirSync('out', { recursive: true })
const temporary = 'out/validate.browser.' + process.pid + '.tmp'
writeFileSync(temporary,
  "import { equal, ucs2length } from '../player/validation-helpers.js'\n" + compiled)
renameSync(temporary, 'out/validate.browser.js')

if (!process.argv.includes('--validator-only')) {
  const outDir = resolve('out/player-package')
  await build({
    configFile: false,
    build: {
      outDir,
      lib: { entry: 'player/PatternPlayer.jsx', formats: ['es'], fileName: 'index', cssFileName: 'style' },
      rolldownOptions: { external: ['react', 'react/jsx-runtime'] },
    },
  })
  writeFileSync(resolve(outDir, 'package.json'), JSON.stringify(manifest, null, 2) + '\n')
  cpSync('player/index.d.ts', resolve(outDir, 'index.d.ts'))
  execFileSync('npm', ['pack', outDir, '--pack-destination', 'out'], { stdio: 'inherit' })
}
