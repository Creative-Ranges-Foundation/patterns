// Strict coverage: every catalogue pattern belongs to one story. Pass files to check drafts together.
import { readFileSync } from 'node:fs'
import { catalogue } from '../catalogue/index.js'
import { storyProblems } from './stories.js'

const files = process.argv.slice(2)
const stories = (files.length ? files : ['catalogue/stories.json']).flatMap(file => JSON.parse(readFileSync(file, 'utf8')))
const problems = storyProblems(stories, catalogue, { complete: true })
if (problems.length) {
  console.error(problems.join('\n') + '\n' + problems.length + ' story problems')
  process.exitCode = 1
} else console.log('Validated', stories.length, 'stories covering all', catalogue.length, 'patterns')
