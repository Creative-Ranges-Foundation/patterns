import React from 'react'

const Part = ({ title, children, className = '' }) => (
  <section className={'story-part ' + className}>
    <h2>{title}</h2>
    {children}
  </section>
)

export function Story({ story }) {
  const { what, why, who, when, where, hear, difference, sources, status } = story
  return (
    <article className="story" aria-label="About this pattern">
      <Part title="What is it?" className="story-what">
        <p>{what}</p>
        {difference && <p className="story-difference"><strong>This one:</strong> {difference}</p>}
      </Part>
      <Part title="Why use it?"><p>{why}</p></Part>
      {(who || when) && <Part title={who && when ? 'Who and when?' : who ? 'Who?' : 'When?'}>
        {who && <p>{who}</p>}
        {when && <p>{when}</p>}
      </Part>}
      <Part title="Where is it used?"><p>{where}</p></Part>
      {hear?.length > 0 && <Part title="Hear it in">
        <ul className="hear">
          {hear.map(({ work, by, note }) => <li key={work + by}>
            <cite>{work}</cite> <span>by {by}</span>
            {note && <p>{note}</p>}
          </li>)}
        </ul>
      </Part>}
      {sources?.length > 0 && <details className="sources">
        <summary>Where we checked this</summary>
        <ul>{sources.map(({ title, url }) => <li key={url}><a href={url} target="_blank" rel="noreferrer">{title}</a></li>)}</ul>
      </details>}
      {status !== 'approved' && <p className="story-review">A teacher hasn’t checked this write-up yet.</p>}
    </article>
  )
}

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
