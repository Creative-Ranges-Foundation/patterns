import React from 'react'

export function Practise({ row }) {
  const { prerequisite, instruction, objective, instruments, document, status } = row
  // A listening task already shows its instruction as the question.
  const steps = [
    ['Before you start', prerequisite],
    ['Try this', instruction !== document.exercise.task?.prompt && instruction],
    ['Aim for', objective],
  ].filter(([, text]) => text)
  return (
    <section className="practise" aria-labelledby="practise-title">
      <h2 id="practise-title">How to practise</h2>
      <dl>{steps.map(([term, text]) => <div key={term}><dt>{term}</dt><dd>{text}</dd></div>)}</dl>
      <p className="practise-for">For {instruments.join(', ').toLowerCase()}.{status !== 'approved' && ' Awaiting teacher review.'}</p>
    </section>
  )
}
