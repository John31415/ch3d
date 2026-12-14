
import { useMemo, useState } from 'react'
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
import { parseLabParams } from '../features/laboratory/labParams.js'

export default function Laboratory() {
  const [params] = useSearchParams()
  const [pointCount, setPointCount] = useState(() => parseLabParams(params).n)
  const [seed, setSeed] = useState(() => parseLabParams(params).seed)
  const [selectedElement, setSelectedElement] = useState(null)

  const result = useMemo(() => {
    const points = generateRandomPointCloud(pointCount, {
      random: createSeededRandom(seed),
    })

    return computeConvexHull3D(points, {
      random: createSeededRandom(seed ^ 0x9E3779B9),
    })
  }, [pointCount, seed])

  const playback = useHullPlayback(result.snapshots, 1000)

  const currentSnapshot = playback.currentSnapshot
  const previousSnapshot =
    playback.currentIndex > 0
      ? result.snapshots[playback.currentIndex - 1]
      : null

  const currentPhase = playback.currentPhase

  const graphSnapshot = graphForPhase(currentSnapshot, previousSnapshot, currentPhase)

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

      <PointCloudControls
        pointCount={pointCount}
        setPointCount={setPointCount}
        seed={seed}
        setSeed={setSeed}
      />

      <div className="laboratory-workspace">
        <section className="geometry-panel">
          <div className="panel-heading">
            <div>
              <span className="section-eyebrow">GEOMETRY</span>
              <h2>Convex hull visualization</h2>
            </div>
          </div>

          <div className="geometry-scene">
            <HullViewer
              snapshot={currentSnapshot}
              previousSnapshot={previousSnapshot}
              phase={currentPhase}
              selectedElement={selectedElement}
              onSelect={setSelectedElement}
            />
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
            <dd>{pointCount}</dd>
          </div>

          <div>
            <dt>Random seed</dt>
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
    </div>
  )
}
