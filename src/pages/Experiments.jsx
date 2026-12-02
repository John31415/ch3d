import { useState } from 'react'
import { runHullBatch } from '../algorithms/experiments/batchExperiment.js'
import { downloadExperimentCsv } from '../algorithms/experiments/exportExperiments.js'
import MetricChart from '../components/experiments/MetricChart.jsx'
import { analyzeScaling } from '../algorithms/experiments/analyzeScaling.js'

const INITIAL_CONFIG = {
  pointCounts: '50, 100, 200, 400',
  repetitions: 3,
  baseSeed: 42,
}

const METRIC_LABELS = {
  elapsedMs: 'Execution time (ms)',
  hullVertices: 'Hull vertices',
  hullEdges: 'Hull edges',
  hullFaces: 'Hull faces',
  processedPoints: 'Processed points',
  externalInsertions: 'External insertions',
  interiorPoints: 'Interior points',
  totalVisibleFaces: 'Visible faces (total)',
  totalHorizonEdges: 'Horizon edges (total)',
  maxActiveFaces: 'Maximum active faces',
  finalConflictCount: 'Remaining conflicts',
}

function formatValue(value) {
  return Number.isInteger(value) ? value : value.toFixed(3)
}

function MetricSummary({ summary }) {
  return (
    <details>
      <summary>
        Statistics for {summary.pointCount} points
      </summary>

      <table>
        <thead>
          <tr>
            <th>Metric</th>
            <th>Mean</th>
            <th>Median</th>
            <th>Minimum</th>
            <th>Maximum</th>
          </tr>
        </thead>

        <tbody>
          {Object.entries(summary.metrics).map(([key, values]) => (
            <tr key={key}>
              <td>{METRIC_LABELS[key] ?? key}</td>
              <td>{formatValue(values.mean)}</td>
              <td>{formatValue(values.median)}</td>
              <td>{formatValue(values.min)}</td>
              <td>{formatValue(values.max)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  )
}

function Experiments() {
  const [config, setConfig] = useState(INITIAL_CONFIG)
  const [results, setResults] = useState(null)
  const [running, setRunning] = useState(false)
  const [error, setError] = useState('')

  function updateConfig(field, value) {
    setConfig(previous => ({
      ...previous,
      [field]: value,
    }))
  }

  async function handleRun(event) {
    event.preventDefault()

    setRunning(true)
    setError('')
    setResults(null)

    // Allow React to render the running state before computation.
    await new Promise(resolve => setTimeout(resolve, 0))

    try {
      const pointCounts = config.pointCounts
        .split(',')
        .map(value => value.trim())
        .filter(Boolean)
        .map(Number)

      const batch = runHullBatch({
        pointCounts,
        repetitions: Number(config.repetitions),
        baseSeed: Number(config.baseSeed),
      })

      setResults(batch)

    } catch (err) {
      setError(err.message || 'An unexpected error occurred.')
    } finally {
      setRunning(false)
    }
  }

  const scalingAnalysis =
    results?.summaries?.length >= 2 &&
      results.summaries.every(
        summary => summary.metrics.elapsedMs.median > 0
      )
      ? analyzeScaling(results.summaries)
      : null

  return (
    <main>
      <header>
        <p>COMPUTATIONAL GEOMETRY</p>
        <h1>Experiments</h1>
        <p>
          Evaluate the randomized incremental 3D convex hull algorithm
          across different input sizes and random seeds.
        </p>
      </header>

      <section>
        <h2>Experiment configuration</h2>

        <form onSubmit={handleRun}>
          <div>
            <label htmlFor="point-counts">
              Point counts
            </label>
            <input
              id="point-counts"
              type="text"
              value={config.pointCounts}
              onChange={event =>
                updateConfig('pointCounts', event.target.value)
              }
              placeholder="50, 100, 200, 400"
            />
            <small>Comma-separated list of point counts.</small>
          </div>

          <div>
            <label htmlFor="repetitions">
              Repetitions per input size
            </label>
            <input
              id="repetitions"
              type="number"
              min="1"
              step="1"
              value={config.repetitions}
              onChange={event =>
                updateConfig('repetitions', event.target.value)
              }
            />
          </div>

          <div>
            <label htmlFor="base-seed">
              Base seed
            </label>
            <input
              id="base-seed"
              type="number"
              min="0"
              step="1"
              value={config.baseSeed}
              onChange={event =>
                updateConfig('baseSeed', event.target.value)
              }
            />
          </div>

          <button type="submit" disabled={running}>
            {running ? 'Running experiments...' : 'Run experiments'}
          </button>
        </form>
      </section>

      {error && (
        <section role="alert">
          <h2>Experiment failed</h2>
          <p>{error}</p>
        </section>
      )}

      {results && (
        <>
          <section>
            <h2>Execution overview</h2>

            <p>
              {results.results.length} experiments completed across{' '}
              {results.configuration.pointCounts.length} input sizes.
            </p>

            <p>
              Repetitions per size: {results.configuration.repetitions}
            </p>

            <p>
              Base seed: {results.configuration.baseSeed}
            </p>

            <button
              type="button"
              onClick={() => downloadExperimentCsv(results)}
            >
              Export results (CSV)
            </button>
          </section>

          <section>
            <h2>Results</h2>

            <table>
              <thead>
                <tr>
                  <th>Points</th>
                  <th>Median time (ms)</th>
                  <th>Hull vertices</th>
                  <th>Hull edges</th>
                  <th>Hull faces</th>
                  <th>External insertions</th>
                  <th>Interior points</th>
                </tr>
              </thead>

              <tbody>
                {results.summaries.map(summary => {
                  const metrics = summary.metrics

                  return (
                    <tr key={summary.pointCount}>
                      <td>{summary.pointCount}</td>
                      <td>{formatValue(metrics.elapsedMs.median)}</td>
                      <td>{formatValue(metrics.hullVertices.mean)}</td>
                      <td>{formatValue(metrics.hullEdges.mean)}</td>
                      <td>{formatValue(metrics.hullFaces.mean)}</td>
                      <td>{formatValue(metrics.externalInsertions.mean)}</td>
                      <td>{formatValue(metrics.interiorPoints.mean)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <div>
              <MetricChart
                title="Execution time"
                description="Median execution time across repetitions."
                data={results.summaries}
                metric="elapsedMs"
                valueLabel="Time (ms)"
              />

              <MetricChart
                title="Convex hull size"
                description="Median number of vertices in the resulting hull."
                data={results.summaries}
                metric="hullVertices"
                valueLabel="Hull vertices"
                valueFormatter={value => value.toFixed(0)}
              />

              <MetricChart
                title="Visible faces"
                description="Median cumulative number of visible faces across insertions."
                data={results.summaries}
                metric="totalVisibleFaces"
                valueLabel="Visible faces"
                valueFormatter={value => value.toFixed(0)}
              />
            </div>
          </section>

          <section>
            <h2>Detailed statistics</h2>

            {results.summaries.map(summary => (
              <MetricSummary
                key={summary.pointCount}
                summary={summary}
              />
            ))}
          </section>

          <section>
            <h2>Individual runs</h2>

            <table>
              <thead>
                <tr>
                  <th>Points</th>
                  <th>Repetition</th>
                  <th>Seed</th>
                  <th>Time (ms)</th>
                  <th>Hull vertices</th>
                  <th>Hull faces</th>
                </tr>
              </thead>

              <tbody>
                {results.results.map(run => (
                  <tr key={`${run.pointCount}-${run.repetition}`}>
                    <td>{run.pointCount}</td>
                    <td>{run.repetition}</td>
                    <td>{run.seed}</td>
                    <td>{formatValue(run.elapsedMs)}</td>
                    <td>{run.hullVertices}</td>
                    <td>{run.hullFaces}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>

          {scalingAnalysis && (
            <section>
              <h2>Empirical scaling analysis</h2>

              <p>
                Estimated exponent from log-log linear regression:
              </p>

              <strong>
                k = {scalingAnalysis.empiricalExponent.toFixed(3)}
              </strong>

              <p>
                The estimated exponent describes the observed growth
                of execution time over the tested input sizes. It is
                an empirical approximation, not an asymptotic proof.
              </p>

              <h3>Normalized execution time</h3>

              <table>
                <thead>
                  <tr>
                    <th>Points</th>
                    <th>Median time (ms)</th>
                    <th>T(n) / (n log₂ n)</th>
                    <th>T(n) / n²</th>
                  </tr>
                </thead>

                <tbody>
                  {scalingAnalysis.normalized.map(item => (
                    <tr key={item.pointCount}>
                      <td>{item.pointCount}</td>
                      <td>{item.medianTimeMs.toFixed(4)}</td>
                      <td>{item.timePerNLogN.toFixed(6)}</td>
                      <td>{item.timePerNSquared.toFixed(6)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </>
      )}
    </main>
  )
}

export default Experiments
