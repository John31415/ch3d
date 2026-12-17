import { useState } from 'react'
import ExperimentForm from '../features/experiments/components/ExperimentForm.jsx'
import RunStatus from '../features/experiments/components/RunStatus.jsx'
import { INITIAL_CONFIG, parseConfig } from '../features/experiments/config.js'
import { useExperimentRunner } from '../features/experiments/useExperimentRunner.js'
import { downloadExperimentCsv } from '../algorithms/experiments/exportExperiments.js'
import MetricChart from '../components/experiments/MetricChart.jsx'
import { analyzeScaling } from '../algorithms/experiments/analyzeScaling.js'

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
  const runner = useExperimentRunner()
  const results = runner.batch

  function handleRun() {
    const parsed = parseConfig(config)
    if (parsed.error) runner.fail(parsed.error)
    else runner.run(parsed.config)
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

        <ExperimentForm
          value={config}
          onChange={setConfig}
          onSubmit={handleRun}
          onCancel={runner.cancel}
          running={runner.status === 'running'}
        />
      </section>

      <RunStatus {...runner} />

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

            <p>Distribution: {results.configuration.distribution}</p>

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
