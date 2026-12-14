import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { computeConvexHull3D } from '../../../algorithms/convex-hull/algorithm.js'
import { graphForPhase } from '../../../algorithms/convex-hull/graphForPhase.js'
import { phaseCounters } from '../../../algorithms/convex-hull/horizonConflicts.js'
import {
    createSeededRandom,
    generateRandomPointCloud,
} from '../../../algorithms/geometry/pointCloud.js'
import { useHullPlayback } from '../../../hooks/useHullPlayback.js'
import HullViewer from '../../../components/visualization/HullViewer.jsx'
import ConflictGraphViewer from '../../../components/visualization/ConflictGraphViewer.jsx'
import StepInspector from '../../../components/visualization/StepInspector.jsx'
import PlaybackControls from '../../../components/visualization/PlaybackControls.jsx'
import PseudocodeBlock from './PseudocodeBlock.jsx'
import { hasWebGL } from '../webgl.js'
import { labPath } from '../../laboratory/labParams.js'
import '../../../styles/algorithm.css'
import HorizonConflictsWidget from './HorizonConflictsWidget.jsx'

const TABS = [
    { id: 'graph', label: 'Graph' },
    { id: 'inspector', label: 'Inspector' },
    { id: 'pe', label: 'P(e)' },
]

export default function ExecutionPlayer({ n = 30, seed = 42 }) {
    const [selectedElement, setSelectedElement] = useState(null)
    const [tab, setTab] = useState('graph')
    const webgl = useMemo(() => hasWebGL(), [])

    const result = useMemo(() => {
        const points = generateRandomPointCloud(n, {
            random: createSeededRandom(seed),
        })
        return computeConvexHull3D(points, {
            random: createSeededRandom(seed ^ 0x9E3779B9),
        })
    }, [n, seed])

    const playback = useHullPlayback(result.snapshots, 1000)
    const current = playback.currentSnapshot
    const previous =
        playback.currentIndex > 0
            ? result.snapshots[playback.currentIndex - 1]
            : null
    const phase = playback.currentPhase

    const graph = graphForPhase(current, previous, phase)
    const counters = useMemo(
        () => phaseCounters(current, previous),
        [current, previous],
    )

    return (
        <div className="execution-player">
            <p className="execution-player-meta">
                <span>n = {n}, seed = {seed}</span>
                <Link to={labPath(n, seed)}>Open in the Laboratory</Link>
            </p>

            <div className="execution-player-layout">
                <div className="execution-player-code">
                    <PseudocodeBlock
                        phaseId={phase?.id ?? null}
                        isInitial={playback.currentIndex === 0 && !phase}
                        isFinal={playback.isLast}
                        counters={counters}
                    />
                </div>

                <div className="execution-player-stage">
                    <div className="execution-player-scene">
                        {webgl ? (
                            <HullViewer
                                snapshot={current}
                                previousSnapshot={previous}
                                phase={phase}
                                selectedElement={selectedElement}
                                onSelect={setSelectedElement}
                            />
                        ) : (
                            <p className="execution-player-nowebgl" role="note">
                                WebGL is not available in this browser, so the 3D
                                scene is hidden. The pseudocode, the conflict
                                graph and the inspector still follow the execution.
                            </p>
                        )}
                    </div>

                    <div role="tablist" aria-label="Execution views" className="execution-player-tabs">
                        {TABS.map((t) => (
                            <button
                                key={t.id}
                                type="button"
                                role="tab"
                                id={`ep-tab-${t.id}`}
                                aria-selected={tab === t.id}
                                aria-controls={`ep-panel-${t.id}`}
                                onClick={() => setTab(t.id)}
                            >
                                {t.label}
                            </button>
                        ))}
                    </div>

                    <div
                        role="tabpanel"
                        id={`ep-panel-${tab}`}
                        aria-labelledby={`ep-tab-${tab}`}
                    >
                        {tab === 'graph' ? (
                            <ConflictGraphViewer
                                graph={graph}
                                selectedElement={selectedElement}
                                onSelect={setSelectedElement}
                                headingLevel={3}
                            />
                        ) : tab === 'inspector' ? (
                            <StepInspector
                                snapshot={current}
                                previousSnapshot={previous}
                                phase={phase}
                                totalSnapshots={playback.totalSnapshots}
                                selectedElement={selectedElement}
                                headingLevel={3}
                            />
                        ) : (
                            <HorizonConflictsWidget snapshot={current} previousSnapshot={previous} />
                        )}
                    </div>

                    <PlaybackControls playback={playback} headingLevel={3} />
                </div>
            </div>
        </div>
    )
}