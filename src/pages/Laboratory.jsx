
import { useMemo, useState } from 'react'
import { computeConvexHull3D } from '../algorithms/convex-hull/algorithm.js'
import {
  createSeededRandom,
  generateRandomPointCloud,
} from '../algorithms/geometry/pointCloud.js'
import { useHullPlayback } from '../hooks/useHullPlayback.js'
import HullViewer from '../components/visualization/HullViewer.jsx'
import StepInspector from '../components/visualization/StepInspector.jsx'

export default function Laboratory() {
  const [pointCount, setPointCount] = useState(30)
  const [seed, setSeed] = useState(42)

  const result = useMemo(() => {
    const points = generateRandomPointCloud(pointCount, {
      random: createSeededRandom(seed),
    })

    return computeConvexHull3D(points, {
      random: createSeededRandom(seed ^ 0x9E3779B9),
    })
  }, [pointCount, seed])

  const playback = useHullPlayback(result.snapshots, 1000)

  return (
    <main>
      <h1>3D Convex Hull Laboratory</h1>

      <p>
        Explore the randomized incremental construction
        of a three-dimensional convex hull.
      </p>

      <section>
        <h2>Point cloud configuration</h2>

        <label>
          Number of points: {pointCount}
          <input
            type="range"
            min="4"
            max="100"
            value={pointCount}
            onChange={(event) => setPointCount(Number(event.target.value))}
          />
        </label>

        <label>
          Random seed:
          <input
            type="number"
            value={seed}
            onChange={(event) => {
              const value = Number(event.target.value)
              if (Number.isInteger(value)) setSeed(value)
            }}
          />
        </label>

        <button onClick={() => setSeed((current) => current + 1)}>
          Generate new point cloud
        </button>
      </section>

      <section>
        <div style={{ height: '500px', width: '100%' }}>
          <HullViewer snapshot={playback.currentSnapshot} />
        </div>

        <div>
          <button onClick={playback.first} disabled={playback.isFirst}>
            First
          </button>

          <button onClick={playback.previous} disabled={playback.isFirst}>
            Previous
          </button>

          <button onClick={playback.togglePlay}>
            {playback.isPlaying ? 'Pause' : 'Play'}
          </button>

          <button onClick={playback.next} disabled={playback.isLast}>
            Next
          </button>

          <button onClick={playback.last} disabled={playback.isLast}>
            Last
          </button>
        </div>

        <p>
          Step: {playback.currentIndex + 1} / {playback.totalSnapshots}
        </p>

        <input
          type="range"
          min={0}
          max={playback.totalSnapshots - 1}
          value={playback.currentIndex}
          onChange={(event) => playback.goTo(Number(event.target.value))}
        />

        <p>Progress: {Math.round(playback.progress * 100)}%</p>
      </section>

      <section>
        <StepInspector
          snapshot={playback.currentSnapshot}
          totalSnapshots={playback.totalSnapshots}
        />

        {playback.currentSnapshot.insertedPoint ? (
          <>
            <p>Point: {playback.currentSnapshot.insertedPoint.id}</p>
            <p>
              Inserted into hull: {
                playback.currentSnapshot.inserted ? 'Yes' : 'No'
              }
            </p>
            <p>
              Visible faces: {
                playback.currentSnapshot.visibleFaceIds.length
              }
            </p>
            <p>
              Horizon edges: {
                playback.currentSnapshot.horizon.length
              }
            </p>
          </>
        ) : (
          <p>Initial tetrahedron.</p>
        )}
      </section>

      <section>
        <h2>Experiment information</h2>
        <p>Input points: {pointCount}</p>
        <p>Seed: {seed}</p>
        <p>Insertion steps: {result.steps.length}</p>
        <p>Final hull vertices: {result.hull.vertices.length}</p>
        <p>Final hull faces: {result.hull.faces.length}</p>
        <p>Conflict graph edges: {result.graph.edgeCount}</p>
      </section>
    </main>
  )
}
