import { chromium } from 'playwright'
import assert from 'node:assert/strict'
const url = process.argv[2] ?? 'http://127.0.0.1:4173'
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM })
try {
  const p = await browser.newPage({ viewport: { width: 390, height: 930 } })
  // Capture actual Web Audio attacks so a tied continuation cannot silently retrigger.
  await p.addInitScript(() => {
    window.attacks = []
    const orig = OscillatorNode.prototype.start
    OscillatorNode.prototype.start = function (t) {
      window.attacks.push(t)
      return orig.call(this, t)
    }
  })
  for (const [id, reverse, onsets] of [
    ['014', false, [0, 8, 12, 20, 24, 32, 36, 44]],
    ['014', true, [0, 4, 12, 16, 24, 28, 36, 40]],
    ['029', false, [0, 6, 18, 24, 30, 42]],
  ]) {
    await p.goto(url + '/?pattern=p22-' + id + '&tempo=60&reverse=' + reverse)
    await p.getByRole('button', { name: 'Play exercise', exact: true }).click()
    await p.waitForFunction(() => window.attacks.length > 0)
    const result = await p.evaluate(() =>
      window.attacks.map((a) => Math.round((a - window.attacks[0]) * 12)),
    )
    assert.deepEqual(result, onsets)
    console.log(id, reverse, result)
  }
} finally {
  await browser.close()
}
