import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { catalogue, catalogueAliases } from '../catalogue/index.js'

test('every ledger row resolves exactly once to an example or a documented alias', () => {
  const examples = new Map(catalogue.map(row => [row.id, row]))
  const aliases = new Map(catalogueAliases.map(row => [row.id, row]))
  const ledger = readFileSync('LEDGER.md', 'utf8').split('<!-- pilot -->')[0]
  const rows = [...ledger.matchAll(/^\| (P\d\d-\d{3}) \|[^\n]*?\| ([^|]*) \|$/gm)]
  assert.equal(examples.size, catalogue.length)
  assert.equal(aliases.size, catalogueAliases.length)
  assert.equal(new Set(rows.map(([, id]) => id)).size, rows.length)
  assert.equal(rows.length, examples.size + aliases.size)

  for (const [, id, status] of rows) {
    assert.notEqual(examples.has(id), aliases.has(id), id)
    if (examples.has(id)) {
      const { example, status: review } = examples.get(id)
      assert.equal(status, `[example](examples/${example}.json)`)
      assert.equal(review, 'awaiting-teacher')
    } else {
      const { target } = aliases.get(id)
      assert.ok(examples.has(target), target)
      assert.equal(status, 'alias of ' + target)
    }
  }
  const totals = `**${rows.length} ledger IDs** with **${examples.size} examples** and **${aliases.size} aliases**`
  for (const file of ['LEDGER.md', 'CORPUS.md', 'COLLECTION.md', 'README.md'])
    assert.ok(readFileSync(file, 'utf8').includes(totals), file)
})
