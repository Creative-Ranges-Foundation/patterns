import { cpSync } from 'node:fs'
cpSync('node_modules/pepperscore/dist/verovio', 'explorer/public/verovio', { recursive: true })
