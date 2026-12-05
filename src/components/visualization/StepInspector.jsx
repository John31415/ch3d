
function SelectedElementInspector({ snapshot, selectedElement }) {
    if (!selectedElement) return null

    const graph = snapshot.conflictGraph

    if (selectedElement.type === 'point') {
        const id = selectedElement.id

        const point =
            snapshot.remainingPoints.find((item) => item.id === id) ??
            (snapshot.insertedPoint?.id === id
                ? snapshot.insertedPoint
                : snapshot.vertices.find((item) => item.id === id))

        if (!point) return null

        const isPending = snapshot.remainingPoints.some(
            (item) => item.id === id,
        )

        const isVertex = snapshot.vertices.some(
            (item) => item.id === id,
        )

        const conflicts =
            graph?.points.find((item) => item.id === id)?.faceIds ?? []

        let status = 'Processed point, not in hull'

        if (isPending) status = 'Pending insertion'
        else if (isVertex) status = 'Hull vertex'

        return (
            <section className="inspector-section">
                <h3>Selected point</h3>

                <p className="inspector-point-id">{id}</p>

                <p className="inspector-coordinates">
                    ({point.position.x.toFixed(3)},{' '}
                    {point.position.y.toFixed(3)},{' '}
                    {point.position.z.toFixed(3)})
                </p>

                <p>
                    Status: <strong>{status}</strong>
                </p>

                <p>
                    Conflicting faces: <strong>{conflicts.length}</strong>
                </p>

                {conflicts.length > 0 && (
                    <ul className="horizon-list">
                        {conflicts.map((faceId) => (
                            <li key={faceId}>
                                <code>{faceId}</code>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        )
    }

    if (selectedElement.type === 'face') {
        const face = snapshot.faces.find(
            (item) => item.id === selectedElement.id,
        )

        if (!face) return null

        const conflicts =
            graph?.faces.find(
                (item) => item.id === face.id,
            )?.pointIds ?? []

        const isVisible = snapshot.visibleFaceIds.includes(face.id)

        return (
            <section className="inspector-section">
                <h3>Selected face</h3>

                <p className="inspector-point-id">{face.id}</p>

                <p>
                    Visible in current iteration:{' '}
                    <strong>{isVisible ? 'Yes' : 'No'}</strong>
                </p>

                <p>Vertices:</p>

                <ul className="horizon-list">
                    {face.vertexIds.map((vertexId) => (
                        <li key={vertexId}>
                            <code>{vertexId}</code>
                        </li>
                    ))}
                </ul>

                <p>
                    Conflicting points: <strong>{conflicts.length}</strong>
                </p>

                {conflicts.length > 0 && (
                    <ul className="horizon-list">
                        {conflicts.map((pointId) => (
                            <li key={pointId}>
                                <code>{pointId}</code>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        )
    }

    return null
}

export default function StepInspector({
    snapshot,
    totalSnapshots,
    selectedElement,
}) {
    if (!snapshot) return null

    const isInitial = snapshot.step === 0
    const point = snapshot.insertedPoint

    const metrics = [
        { label: 'Vertices', value: snapshot.vertices.length },
        { label: 'Edges', value: snapshot.edges.length },
        { label: 'Faces', value: snapshot.faces.length },
        { label: 'Visible faces', value: snapshot.visibleFaces?.length ?? 0 },
        { label: 'Horizon edges', value: snapshot.horizon.length },
        { label: 'Created faces', value: snapshot.createdFaceIds.length },
    ]

    return (
        <section className="step-inspector">
            <div className="panel-heading">
                <div>
                    <span className="section-eyebrow">ALGORITHM STATE</span>
                    <h2>Iteration inspector</h2>
                </div>

                <span className="step-counter">
                    {snapshot.step + 1} / {totalSnapshots}
                </span>
            </div>

            <SelectedElementInspector
                snapshot={snapshot}
                selectedElement={selectedElement}
            />

            <section className="inspector-section">
                <h3>Processed point</h3>

                {isInitial ? (
                    <p>Initial tetrahedron constructed.</p>
                ) : (
                    <>
                        <p className="inspector-point-id">
                            {point?.id ?? 'Unknown point'}
                        </p>

                        {point && (
                            <p className="inspector-coordinates">
                                ({point.position.x.toFixed(3)},{' '}
                                {point.position.y.toFixed(3)},{' '}
                                {point.position.z.toFixed(3)})
                            </p>
                        )}

                        <p>
                            Outside current hull:{' '}
                            <strong>{snapshot.inserted ? 'Yes' : 'No'}</strong>
                        </p>
                    </>
                )}
            </section>

            <section className="inspector-section">
                <h3>Geometric state</h3>

                <dl className="geometry-metrics">
                    {metrics.map(({ label, value }) => (
                        <div key={label}>
                            <dt>{label}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            {!isInitial && (
                <section className="inspector-section">
                    <h3>Horizon</h3>

                    {snapshot.horizon.length === 0 ? (
                        <p>
                            Empty: the point was inside or on the hull.
                        </p>
                    ) : (
                        <ul className="horizon-list">
                            {snapshot.horizon.map((edge, index) => (
                                <li key={`${edge.from}-${edge.to}-${index}`}>
                                    <code>{edge.from} → {edge.to}</code>
                                </li>
                            ))}
                        </ul>
                    )}
                </section>
            )}
        </section>
    )
}
