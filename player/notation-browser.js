export async function sampleNotation(page, { loop = false } = {}) {
  const finish = page.evaluate(loop => new Promise(resolve => {
    const panel = document.querySelector('.notation-scroll')
    const progress = document.querySelector('.transport .progress')
    const button = document.querySelector('.transport .play')
    const deadline = performance.now() + 8000
    const result = { samples: 0, hidden: 0, wrapped: false, pageMoved: false }
    let started
    let pageX
    let pageY
    let previous = 0
    function sample(now) {
      if (button.getAttribute('aria-label') === 'Stop') {
        if (!started) {
          started = true
          pageX = window.scrollX
          pageY = window.scrollY
        }
        result.pageMoved ||= window.scrollX !== pageX || window.scrollY !== pageY
        const notes = [...panel.querySelectorAll('.reader-note.is-playing')]
        const percent = parseFloat(progress.style.width)
        if (notes.length) {
          const left = panel.getBoundingClientRect().left + panel.clientLeft
          const right = left + panel.clientWidth
          result.samples++
          if (notes.some(note => {
            const box = note.getBoundingClientRect()
            return box.left < left - 1 || box.right > right + 1
          })) result.hidden++
          if (percent < previous) result.wrapped = true
          previous = percent
        }
        if (loop && result.wrapped) return resolve(result)
      } else if (started) {
        return resolve(result)
      }
      if (now >= deadline) resolve(result)
      else requestAnimationFrame(sample)
    }
    requestAnimationFrame(sample)
  }), loop)
  await page.getByRole('button', { name: 'Play exercise', exact: true }).click()
  const result = await finish
  const stop = page.getByRole('button', { name: 'Stop', exact: true })
  if (await stop.count()) await stop.click()
  return result
}
