import { computeConvexHull3D } from '../algorithms/convex-hull/algorithm.js'
import {
  createSeededRandom,
  generateRandomPointCloud,
} from '../algorithms/geometry/pointCloud.js'
import { useHullPlayback } from '../hooks/useHullPlayback.js'
import HullViewer from '../components/visualization/HullViewer.jsx'
import StepInspector from '../components/visualization/StepInspector.jsx'
import PointCloudControls from '../components/visualization/PointCloudControls.jsx'
import PlaybackControls from '../components/visualization/PlaybackControls.jsx'
import ConflictGraphViewer from '../components/visualization/ConflictGraphViewer.jsx'
import { graphForPhase } from '../algorithms/convex-hull/graphForPhase.js'
import { useSearchParams } from 'react-router-dom'
import { parseLabParams, parsePresetParam } from '../features/laboratory/labParams.js'
import { findPreset } from '../features/laboratory/presets.js'
import PresetPanel from '../features/laboratory/PresetPanel.jsx'
import { presetStrings } from '../features/laboratory/strings.js'
import SceneErrorBoundary from '../components/visualization/SceneErrorBoundary.jsx'
import { hasWebGL } from '../features/algorithm/webgl.js'
import { useCallback, useMemo, useState } from 'react'

// A preset uses the seed directly as the insertion-order seed (the convention
// of the 300-order measurements); the random cloud keeps its own derivation.
function computeRun(preset, pointCount, seed) {
  try {
    if (preset) {
      return {
        points: preset.points,
        result: computeConvexHull3D(preset.points, { random: createSeededRandom(seed) }),
      }
    }
    const points = generateRandomPointCloud(pointCount, { random: createSeededRandom(seed) })
    return {
      points,
      result: computeConvexHull3D(points, { random: createSeededRandom(seed ^ 0x9E3779B9) }),
    }
  } catch (error) {
    return { points: [], error: error.message }
  }
}

function SceneUnavailable() {
  return (
    <p className="lab-nowebgl" role="note">
      WebGL is not available in this browser, so the 3D scene is hidden. The
      conflict graph, the inspector and the playback controls still follow the
      execution.
    </p>
  )
}

function LabRun({ result, inputCount, seed, seedLabel }) {
  // The selection belongs to one run: another seed or size yields new ids.
  const [selection, setSelection] = useState({ result, element: null })
  const selectedElement = selection.result === result ? selection.element : null
  const setSelectedElement = useCallback(
    (element) => setSelection({ result, element }),
    [result],
  )
  const webgl = useMemo(() => hasWebGL(), [])
  const playback = useHullPlayback(result.snapshots, 1000)

  const currentSnapshot = playback.currentSnapshot
  const previousSnapshot =
    playback.currentIndex > 0
      ? result.snapshots[playback.currentIndex - 1]
      : null

  const currentPhase = playback.currentPhase

  const graphSnapshot = graphForPhase(currentSnapshot, previousSnapshot, currentPhase)

  return (
    <>
      <div className="laboratory-workspace">
        <section className="geometry-panel">
          <div className="panel-heading">
            <div>
              <span className="section-eyebrow">GEOMETRY</span>
              <h2>Convex hull visualization</h2>
            </div>
          </div>

          <div className="geometry-scene">
            {webgl ? (
              <SceneErrorBoundary fallback={<SceneUnavailable />}>
                <HullViewer
                  snapshot={currentSnapshot}
                  previousSnapshot={previousSnapshot}
                  phase={currentPhase}
                  selectedElement={selectedElement}
                  onSelect={setSelectedElement}
                  final={playback.isLast}
                />
              </SceneErrorBoundary>
            ) : (
              <SceneUnavailable />
            )}
          </div>
        </section>

        <ConflictGraphViewer
          graph={graphSnapshot}
          selectedElement={selectedElement}
          onSelect={setSelectedElement}
        />
      </div>

      <StepInspector
        snapshot={currentSnapshot}
        previousSnapshot={previousSnapshot}
        phase={currentPhase}
        totalSnapshots={playback.totalSnapshots}
        selectedElement={selectedElement}
      />

      <PlaybackControls playback={playback} />

      <section className="experiment-summary">
        <span className="section-eyebrow">EXPERIMENT</span>
        <h2>Execution summary</h2>

        <dl className="experiment-metrics">
          <div>
            <dt>Input points</dt>
            <dd>{inputCount}</dd>
          </div>

          <div>
            <dt>{seedLabel}</dt>
            <dd>{seed}</dd>
          </div>

          <div>
            <dt>Insertion steps</dt>
            <dd>{result.steps.length}</dd>
          </div>

          <div>
            <dt>Final hull vertices</dt>
            <dd>{result.hull.vertices.length}</dd>
          </div>

          <div>
            <dt>Final hull faces</dt>
            <dd>{result.hull.faces.length}</dd>
          </div>

          <div>
            <dt>Conflict graph edges</dt>
            <dd>{result.graph.edgeCount}</dd>
          </div>
        </dl>
      </section>
    </>
  )
}

export default function Laboratory() {
  const [params] = useSearchParams()
  const [pointCount, setPointCount] = useState(() => parseLabParams(params).n)
  const [seed, setSeed] = useState(() => parseLabParams(params).seed)
  const [presetId, setPresetId] = useState(() => parsePresetParam(params))

  const preset = findPreset(presetId)
  const run = useMemo(
    () => computeRun(preset, pointCount, seed),
    [preset, pointCount, seed],
  )

  return (
    <div className="laboratory">
      <header className="laboratory-header">
        <div>
          <span className="section-eyebrow">
            INTERACTIVE ENVIRONMENT
          </span>

          <h1>3D Convex Hull Laboratory</h1>

          <p>
            Explore randomized incremental construction
            through an interactive geometric simulation.
          </p>
        </div>
      </header>

      <PresetPanel
        preset={preset}
        onPresetChange={setPresetId}
        seed={seed}
        setSeed={setSeed}
        run={run}
      />

      {!preset && (
        <PointCloudControls
          pointCount={pointCount}
          setPointCount={setPointCount}
          seed={seed}
          setSeed={setSeed}
        />
      )}

      {run.error ? (
        <section className="lab-error" role="alert">
          <h2>{presetStrings.errorTitle}</h2>
          <p>{run.error}</p>
        </section>
      ) : (
        <LabRun
          key={presetId ?? 'random'}
          result={run.result}
          inputCount={run.points.length}
          seed={seed}
          seedLabel={preset ? presetStrings.orderSeed : 'Random seed'}
        />
      )}
    </div>
  )
}