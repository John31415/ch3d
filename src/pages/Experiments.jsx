import { useState } from 'react'
import { downloadExperimentCsv } from '../algorithms/experiments/exportExperiments.js'
import ExperimentForm from '../features/experiments/components/ExperimentForm.jsx'
import FigurePanel from '../features/experiments/components/FigurePanel.jsx'
import ResultsTable from '../features/experiments/components/ResultsTable.jsx'
import RunStatus from '../features/experiments/components/RunStatus.jsx'
import { INITIAL_CONFIG, parseConfig } from '../features/experiments/config.js'
import { COST_FIGURES, FIGURES, SERIES } from '../features/experiments/figures.js'
import { useExperimentRunner } from '../features/experiments/useExperimentRunner.js'
import '../styles/experiments.css'

const EMPTY = { key: '', last: null, batches: {} }

function Experiments() {
  const [config, setConfig] = useState(INITIAL_CONFIG)
  const [history, setHistory] = useState(EMPTY)
  const runner = useExperimentRunner()
  const { batch } = runner

  // Overlay runs that share sizes, repetitions and seed (state adjusted during render).
  if (batch && batch !== history.last) {
    const { pointCounts, repetitions, baseSeed, distribution } = batch.configuration
    const key = JSON.stringify([pointCounts, repetitions, baseSeed])
    setHistory({
      key,
      last: batch,
      batches: { ...(key === history.key ? history.batches : {}), [distribution]: batch },
    })
  }

  const shown = SERIES.filter(name => history.batches[name])

  function handleRun() {
    const parsed = parseConfig(config)
    if (parsed.error) runner.fail(parsed.error)
    else runner.run(parsed.config)
  }

  return (
    <main className="exp-page">
      <header>
        <h1>Experiments</h1>
        <p>Measure the algorithm on random inputs and compare the counts with the proved bounds.</p>
      </header>

      <ExperimentForm
        value={config}
        onChange={setConfig}
        onSubmit={handleRun}
        onCancel={runner.cancel}
        running={runner.status === 'running'}
      />

      {!(runner.status === 'idle' && shown.length) && <RunStatus {...runner} />}

      {shown.length > 0 && (
        <>
          <ul className="exp-legend">
            {shown.map(name => (
              <li key={name}>
                <span className={`exp-key is-${name}`} aria-hidden="true">
                  {{ cube: '■', ball: '●', sphere: '▲' }[name]}
                </span>
                {name}
                <button type="button" className="secondary-button" onClick={() => downloadExperimentCsv(history.batches[name])}>
                  CSV
                </button>
              </li>
            ))}
          </ul>

          <section>
            <h2>Against the theory</h2>
            <div className="exp-grid-panels">
              {FIGURES.map(f => <FigurePanel key={f.id} figure={f} history={history.batches} />)}
            </div>
          </section>

          <section>
            <h2>Implementation cost</h2>
            <div className="exp-grid-panels">
              {COST_FIGURES.map(f => <FigurePanel key={f.id} figure={f} history={history.batches} />)}
              <aside className="exp-note">
                <h3>How to read these results</h3>
                <ul>
                  <li>Bounds limit an expectation. A single run may behave differently.</li>
                  <li>Markers are means over the repetitions; bars show one sample standard deviation.</li>
                  <li>Each repetition changes both the point cloud and the insertion order.</li>
                  <li>Measurements support the analysis but prove nothing asymptotic.</li>
                </ul>
              </aside>
            </div>
          </section>

          <section>
            <h2>Data</h2>
            <ResultsTable history={history.batches} />
          </section>
        </>
      )}
    </main>
  )
}

export default Experiments
