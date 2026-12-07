import { useEffect, useMemo, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import useReducedMotion from '../../hooks/useReducedMotion'
import { HERO_VIEW, projectHull, rotatePoint } from './heroProjection.js'
import { HOME_SEED } from './homeData.js'
import { heroStrings } from './strings.js'

const SPEED = 0.00012 // rad/ms: about one turn every 52 s
const EXTENT = 1.8 // the point cloud lives in [-1, 1]^3

function HeroHull({ snapshot, seed = HOME_SEED }) {
    const reducedMotion = useReducedMotion()
    const [paused, setPaused] = useState(false)
    const [yaw, setYaw] = useState(HERO_VIEW.yaw)
    const animate = !reducedMotion && !paused

    useEffect(() => {
        if (!animate) return undefined

        let frame = 0
        let last = performance.now()

        const tick = (now) => {
            const dt = now - last
            last = now
            setYaw((value) => value + dt * SPEED)
            frame = requestAnimationFrame(tick)
        }

        frame = requestAnimationFrame(tick)
        return () => cancelAnimationFrame(frame)
    }, [animate])

    const scene = useMemo(
        () => projectHull(snapshot, { yaw, pitch: HERO_VIEW.pitch }),
        [snapshot, yaw],
    )

    const interior = useMemo(
        () =>
            snapshot.nonHullPoints.map((point) => {
                const [x, y] = rotatePoint(point.position, yaw, HERO_VIEW.pitch)
                return { id: point.id, x, y: -y }
            }),
        [snapshot, yaw],
    )

    const hullCount = snapshot.vertices.length
    const label = heroStrings.describe({
        n: hullCount + interior.length,
        h: hullCount,
        faces: snapshot.faces.length,
        edges: scene.edges.length,
        seed,
    })

    return (
        <figure className="hero-hull">
            <svg
                role="img"
                aria-label={label}
                viewBox={`${-EXTENT} ${-EXTENT} ${2 * EXTENT} ${2 * EXTENT}`}
            >
                <g className="hero-hull-faces">
                    {scene.faces.map((face) => (
                        <polygon
                            key={face.id}
                            points={face.points.map((p) => p.join(',')).join(' ')}
                            fillOpacity={0.18 + 0.5 * face.shade}
                        />
                    ))}
                </g>

                <g className="hero-hull-edges">
                    {scene.edges.map((edge) => (
                        <line
                            key={edge.key}
                            className={edge.hidden ? 'is-hidden' : undefined}
                            x1={edge.a[0]}
                            y1={edge.a[1]}
                            x2={edge.b[0]}
                            y2={edge.b[1]}
                        />
                    ))}
                </g>

                <g className="hero-hull-interior">
                    {interior.map((point) => (
                        <circle key={point.id} cx={point.x} cy={point.y} r={0.035} />
                    ))}
                </g>

                <g className="hero-hull-vertices">
                    {scene.vertices.map((vertex) => (
                        <circle key={vertex.id} cx={vertex.x} cy={vertex.y} r={0.045} />
                    ))}
                </g>
            </svg>

            {!reducedMotion && (
                <button
                    type="button"
                    className="hero-hull-toggle"
                    aria-pressed={paused}
                    aria-label={paused ? heroStrings.resume : heroStrings.pause}
                    title={paused ? heroStrings.resume : heroStrings.pause}
                    onClick={() => setPaused((value) => !value)}
                >
                    {paused ? (
                        <Play size={15} strokeWidth={1.8} />
                    ) : (
                        <Pause size={15} strokeWidth={1.8} />
                    )}
                </button>
            )}
        </figure>
    )
}

export default HeroHull
