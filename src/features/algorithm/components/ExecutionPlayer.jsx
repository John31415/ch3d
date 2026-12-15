import { useEffect, useMemo, useRef, useState } from 'react'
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
import PseudocodeBlock, { PseudocodeNotes } from './PseudocodeBlock.jsx'
import HorizonConflictsWidget from './HorizonConflictsWidget.jsx'
import { hasWebGL } from '../webgl.js'
import { labPath } from '../../laboratory/labParams.js'
import '../../../styles/algorithm.css'

const TABS = [
    { id: 'graph', label: 'Graph' },
    { id: 'inspector', label: 'Inspector' },
    { id: 'pe', label: 'P(e)' },
]

// True while the player is on screen. Without IntersectionObserver (jsdom,
// very old browsers) it stays true, so nothing is hidden.
function useInView(ref) {
    const [inView, setInView] = useState(
        () => typeof IntersectionObserver === 'undefined',
    )

    useEffect(() => {
        const node = ref.current
        if (!node || typeof IntersectionObserver === 'undefined') return undefined

        const observer = new IntersectionObserver(
            ([entry]) => setInView(entry.isIntersecting),
            { rootMargin: '0px 0px -30% 0px' },
        )
        observer.observe(node)
        return () => observer.disconnect()
    }, [ref])

    return inView
}

export default function ExecutionPlayer({ n = 30, seed = 42 }) {
    const rootRef = useRef(null)
    const inView = useInView(rootRef)

    // Free space between the player and the right edge of the viewport, so
    // the floating window only reserves what the page margin does not cover.
    useEffect(() => {
        const root = rootRef.current
        if (!root) return undefined

        const update = () => {
            const free =
                document.documentElement.clientWidth -
                root.getBoundingClientRect().right
            root.style.setProperty(
                '--ep-free-right',
                `${Math.max(0, Math.round(free))}px`,
            )
        }

        update()
        window.addEventListener('resize', update)
        return () => window.removeEventListener('resize', update)
    }, [])

    const [floating, setFloating] = useState(true)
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
        <div className="execution-player" ref={rootRef}>
            <p className="execution-player-meta">
                <span>n = {n}, seed = {seed}</span>
                <Link to={labPath(n, seed)}>Open in the Laboratory</Link>
                <button
                    type="button"
                    className="execution-player-float-toggle"
                    aria-pressed={floating}
                    onClick={() => setFloating((value) => !value)}
                >
                    Floating windows
                </button>
            </p>

            <div
                className="execution-player-layout"
                data-float={floating ? 'true' : 'false'}
            >
                <div className="execution-player-code">
                    <PseudocodeBlock
                        phaseId={phase?.id ?? null}
                        isInitial={playback.currentIndex === 0 && !phase}
                        isFinal={playback.isLast}
                        counters={counters}
                        showNotes={false}
                    />
                </div>

                <div
                    className="execution-player-dock"
                    data-active={inView ? 'true' : 'false'}
                >
                    <PlaybackControls playback={playback} headingLevel={3} />

                    <section className="execution-player-scene" aria-label="3D scene">
                        {webgl ? (
                            <HullViewer
                                snapshot={current}
                                previousSnapshot={previous}
                                phase={phase}
                                selectedElement={selectedElement}
                                onSelect={setSelectedElement}
                                final={playback.isLast}
                            />
                        ) : (
                            <p className="execution-player-nowebgl" role="note">
                                WebGL is not available in this browser, so the 3D
                                scene is hidden. The pseudocode, the conflict
                                graph and the inspector still follow the execution.
                            </p>
                        )}
                    </section>
                </div>

                <div className="execution-player-details">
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
                            <HorizonConflictsWidget
                                snapshot={current}
                                previousSnapshot={previous}
                            />
                        )}
                    </div>
                </div>

                <section className="execution-player-notes">
                    <h3>Notes on specific lines</h3>
                    <PseudocodeNotes />
                </section>
            </div>
        </div>
    )
}