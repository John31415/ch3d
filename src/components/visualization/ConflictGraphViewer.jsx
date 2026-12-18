import { useMemo } from 'react'
import { buildGraphLayout } from './conflictGraphLayout.js'

const SVG_WIDTH = 760

function GraphMetrics({ points, faces, edges, maxDegree }) {
    const metrics = [
        { label: 'Points', value: points.length },
        { label: 'Faces', value: faces.length },
        { label: 'Conflicts', value: edges.length },
        { label: 'Max degree', value: maxDegree },
    ]

    return (
        <div className="conflict-graph-metrics">
            {metrics.map(({ label, value }) => (
                <div className="conflict-graph-metric" key={label}>
                    <span className="conflict-graph-metric-label">
                        {label}
                    </span>
                    <strong className="conflict-graph-metric-value">
                        {value}
                    </strong>
                </div>
            ))}
        </div>
    )
}

function GraphNode({
    x,
    y,
    label,
    type,
    selected,
    onSelect,
}) {
    const handleClick = (event) => {
        event.stopPropagation()
        onSelect?.({ type, id: label })
    }

    const handleKeyDown = (event) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            onSelect?.({ type, id: label })
        }
    }

    const className = [
        type === 'point'
            ? 'conflict-graph-point-node'
            : 'conflict-graph-face-node',
        selected ? 'is-selected' : '',
    ].filter(Boolean).join(' ')

    if (type === 'point') {
        return (
            <g
                className={className}
                onClick={handleClick}
                onKeyDown={handleKeyDown}
                role="button"
                tabIndex={0}
                aria-label={`Select point ${label}`}
                aria-pressed={selected}
            >
                <circle cx={x} cy={y} r="7" />
                <text
                    x={x - 18}
                    y={y + 4}
                    textAnchor="end"
                    className="conflict-graph-node-label"
                >
                    {label}
                </text>
            </g>
        )
    }

    return (
        <g
            className={className}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            role="button"
            tabIndex={0}
            aria-label={`Select face ${label}`}
            aria-pressed={selected}
        >
            <rect
                x={x - 7}
                y={y - 7}
                width="14"
                height="14"
                rx="2"
            />
            <text
                x={x + 18}
                y={y + 4}
                textAnchor="start"
                className="conflict-graph-node-label"
            >
                {label}
            </text>
        </g>
    )
}

function ConflictGraphSvg({
    layout,
    selectedElement,
    onSelect,
}) {
    const { points, faces, edges, height } = layout

    return (
        <div className="conflict-graph-canvas">
            <svg
                className="conflict-graph-svg"
                viewBox={`0 0 ${SVG_WIDTH} ${height}`}
                role="img"
                aria-label={`Bipartite conflict graph with ${points.length} points, ${faces.length} faces and ${edges.length} conflicts`}
            >
                <title>Conflict graph</title>
                <desc>
                    Each edge connects a point to a hull face that it can see.
                </desc>

                <g className="conflict-graph-edges">
                    {edges.map((edge) => {
                        const selected =
                            (selectedElement?.type === 'point' &&
                                selectedElement.id === edge.pointId) ||
                            (selectedElement?.type === 'face' &&
                                selectedElement.id === edge.faceId)

                        return (
                            <line
                                key={edge.id}
                                className={selected ? 'is-selected' : ''}
                                x1={edge.source.x}
                                y1={edge.source.y}
                                x2={edge.target.x}
                                y2={edge.target.y}
                            />
                        )
                    })}
                </g>

                <g className="conflict-graph-nodes">
                    {points.map((point) => {
                        const position = layout.pointPositions.get(point.id)

                        return (
                            <GraphNode
                                key={`point-${point.id}`}
                                selected={
                                    selectedElement?.type === 'point' &&
                                    selectedElement.id === point.id
                                }
                                onSelect={onSelect}
                                x={position.x}
                                y={position.y}
                                label={point.id}
                                type="point"
                            />
                        )
                    })}

                    {faces.map((face) => {
                        const position = layout.facePositions.get(face.id)

                        return (
                            <GraphNode
                                key={`face-${face.id}`}
                                selected={
                                    selectedElement?.type === 'face' &&
                                    selectedElement.id === face.id
                                }
                                onSelect={onSelect}
                                x={position.x}
                                y={position.y}
                                label={face.id}
                                type="face"
                            />
                        )
                    })}
                </g>
            </svg>
        </div>
    )
}

export default function ConflictGraphViewer({
    graph,
    selectedElement,
    onSelect,
    headingLevel = 2,
}) {

    const Heading = `h${headingLevel}`
    const layout = useMemo(
        () => buildGraphLayout(graph),
        [graph],
    )

    if (!graph) {
        return (
            <section className="conflict-graph-panel">
                <div className="conflict-graph-empty">
                    The conflict graph is created once the initial tetrahedron exists.
                </div>
            </section>
        )
    }

    return (
        <section className="conflict-graph-panel">
            <header className="conflict-graph-header">
                <div className="conflict-graph-heading">
                    <span className="section-eyebrow">
                        ALGORITHM STATE
                    </span>
                    <Heading>Conflict graph</Heading>
                    <p>
                        Visibility relationships between remaining points
                        and active hull faces.
                    </p>
                </div>

                <GraphMetrics
                    points={layout.points}
                    faces={layout.faces}
                    edges={layout.edges}
                    maxDegree={layout.maxDegree}
                />
            </header>

            <div className="conflict-graph-legend">
                <span>
                    <i className="conflict-graph-legend-point" />
                    Points
                </span>
                <span>
                    <i className="conflict-graph-legend-face" />
                    Faces
                </span>
                <span>
                    <i className="conflict-graph-legend-edge" />
                    Visibility conflict
                </span>
            </div>

            {layout.points.length === 0 && layout.faces.length === 0 ? (
                <div className="conflict-graph-empty">
                    No remaining points or active faces.
                </div>
            ) : (
                <div className="conflict-graph-columns">
                    <span>REMAINING POINTS</span>
                    <span>ACTIVE FACES</span>
                </div>
            )}

            {(layout.points.length > 0 || layout.faces.length > 0) && (
                <ConflictGraphSvg
                    layout={layout}
                    selectedElement={selectedElement}
                    onSelect={onSelect}
                />
            )}
        </section>
    )
}
