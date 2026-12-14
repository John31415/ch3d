function getEdgeKey(from, to) {
    return [from, to].sort().join('|')
}

function getPhaseGeometry(snapshot, previousSnapshot, phase) {
    if (!snapshot) {
        return {
            vertices: [],
            edges: [],
            faces: [],
            visibleFaces: [],
            horizon: [],
            createdFaces: [],
        }
    }

    if (!previousSnapshot || !phase) {
        return {
            vertices: snapshot.vertices,
            edges: snapshot.edges,
            faces: snapshot.faces,
            visibleFaces: snapshot.visibleFaces ?? [],
            horizon: snapshot.horizon ?? [],
            createdFaces: snapshot.faces.filter(
                (face) => snapshot.createdFaceIds?.includes(face.id),
            ),
        }
    }

    const visibleIds = new Set(snapshot.visibleFaceIds ?? [])
    const createdIds = new Set(snapshot.createdFaceIds ?? [])

    const retainedFaces = previousSnapshot.faces.filter(
        (face) => !visibleIds.has(face.id),
    )

    const retainedEdgeKeys = new Set()

    retainedFaces.forEach((face) => {
        const ids = face.vertexIds

        for (let i = 0; i < ids.length; i++) {
            retainedEdgeKeys.add(
                getEdgeKey(ids[i], ids[(i + 1) % ids.length]),
            )
        }
    })

    const retainedEdges = previousSnapshot.edges.filter(
        (edge) =>
            retainedEdgeKeys.has(
                getEdgeKey(...edge.vertexIds),
            ),
    )

    switch (phase.id) {
        case 'select-point':
        case 'check-visibility':
            return {
                vertices: previousSnapshot.vertices,
                edges: previousSnapshot.edges,
                faces: previousSnapshot.faces,
                visibleFaces: [],
                horizon: [],
                createdFaces: [],
            }

        case 'detect-visible-faces':
            return {
                vertices: previousSnapshot.vertices,
                edges: previousSnapshot.edges,
                faces: previousSnapshot.faces,
                visibleFaces: snapshot.visibleFaces ?? [],
                horizon: [],
                createdFaces: [],
            }

        case 'remove-visible-faces':
            return {
                vertices: previousSnapshot.vertices,
                edges: retainedEdges,
                faces: retainedFaces,
                visibleFaces: [],
                horizon: [],
                createdFaces: [],
            }

        case 'identify-horizon':
            return {
                vertices: previousSnapshot.vertices,
                edges: retainedEdges,
                faces: retainedFaces,
                visibleFaces: [],
                horizon: snapshot.horizon ?? [],
                createdFaces: [],
            }

        case 'create-new-faces': {
            const createdFaces = snapshot.faces.filter(
                (face) => createdIds.has(face.id),
            )

            return {
                vertices: [
                    ...new Map(
                        [
                            ...previousSnapshot.vertices,
                            ...snapshot.vertices,
                        ].map((vertex) => [vertex.id, vertex]),
                    ).values(),
                ],
                edges: snapshot.edges,
                faces: [...retainedFaces, ...createdFaces],
                visibleFaces: [],
                horizon: snapshot.horizon ?? [],
                createdFaces,
            }
        }

        case 'update-structures':
        case 'process-interior-point':
            return {
                vertices: snapshot.vertices,
                edges: snapshot.edges,
                faces: snapshot.faces,
                visibleFaces: [],
                horizon: snapshot.horizon ?? [],
                createdFaces: snapshot.faces.filter(
                    (face) => createdIds.has(face.id),
                ),
            }

        default:
            return {
                vertices: snapshot.vertices,
                edges: snapshot.edges,
                faces: snapshot.faces,
                visibleFaces: snapshot.visibleFaces ?? [],
                horizon: snapshot.horizon ?? [],
                createdFaces: [],
            }
    }
}

function SelectedElementInspector({
    snapshot,
    previousSnapshot,
    phase,
    geometry,
    selectedElement,
}) {
    if (!selectedElement) return null

    const graph =
        phase &&
            !['update-structures', 'process-interior-point'].includes(phase.id)
            ? previousSnapshot?.conflictGraph
            : snapshot.conflictGraph

    const allVertices = new Map(
        [
            ...(previousSnapshot?.historicalVertices ?? []),
            ...(previousSnapshot?.vertices ?? []),
            ...(snapshot.historicalVertices ?? []),
            ...(snapshot.vertices ?? []),
        ].map((vertex) => [vertex.id, vertex]),
    )

    const allFaces = new Map(
        [
            ...(previousSnapshot?.faces ?? []),
            ...(snapshot.visibleFaces ?? []),
            ...(snapshot.faces ?? []),
        ].map((face) => [face.id, face]),
    )

    const allEdges = new Map(
        [
            ...(previousSnapshot?.edges ?? []),
            ...(snapshot.edges ?? []),
        ].map((edge) => [edge.id, edge]),
    )

    const allPoints = new Map(
        [
            ...(previousSnapshot?.remainingPoints ?? []),
            ...(previousSnapshot?.nonHullPoints ?? []),
            ...(previousSnapshot?.vertices ?? []),
            ...(snapshot.remainingPoints ?? []),
            ...(snapshot.nonHullPoints ?? []),
            ...(snapshot.insertedPoint ? [snapshot.insertedPoint] : []),
        ].map((point) => [point.id, point]),
    )

    const isDisplayedFace = (id) =>
        geometry.faces.some((face) => face.id === id)

    const isDisplayedEdge = (id) =>
        geometry.edges.some((edge) => edge.id === id)

    const isVisibleFace = (id) =>
        geometry.visibleFaces.some((face) => face.id === id)

    const isHorizonEdge = (edge) =>
        geometry.horizon.some(
            (item) =>
                getEdgeKey(item.from, item.to) ===
                getEdgeKey(...edge.vertexIds),
        )

    const isCreatedFace = (id) =>
        geometry.createdFaces.some((face) => face.id === id)

    if (selectedElement.type === 'point') {
        const point = allPoints.get(selectedElement.id)

        if (!point) return null

        const isPending =
            snapshot.remainingPoints?.some(
                (item) => item.id === point.id,
            ) ?? false

        const isInserted = snapshot.insertedPoint?.id === point.id

        const isVertex = geometry.vertices.some(
            (item) => item.id === point.id,
        )

        const conflicts =
            graph?.points.find(
                (item) => item.id === point.id,
            )?.faceIds ?? []

        let status = 'Processed point, not in hull'

        if (isPending) status = 'Pending insertion'
        else if (isInserted) status = 'Currently processed'
        else if (isVertex) status = 'Hull vertex'

        return (
            <section className="inspector-section inspector-selected">
                <h3>Selected point</h3>

                <p className="inspector-point-id">{point.id}</p>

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

    if (selectedElement.type === 'vertex') {
        const vertex = allVertices.get(selectedElement.id)

        if (!vertex) return null

        const incidentEdges = geometry.edges.filter(
            (edge) => edge.vertexIds.includes(vertex.id),
        )

        const incidentFaces = geometry.faces.filter(
            (face) => face.vertexIds.includes(vertex.id),
        )

        return (
            <section className="inspector-section inspector-selected">
                <h3>Selected vertex</h3>

                <p className="inspector-point-id">{vertex.id}</p>

                <p className="inspector-coordinates">
                    ({vertex.position.x.toFixed(3)},{' '}
                    {vertex.position.y.toFixed(3)},{' '}
                    {vertex.position.z.toFixed(3)})
                </p>

                <p>
                    Type: <strong>Hull vertex</strong>
                </p>

                <p>
                    Incident edges: <strong>{incidentEdges.length}</strong>
                </p>

                {incidentEdges.length > 0 && (
                    <ul className="horizon-list">
                        {incidentEdges.map((edge) => (
                            <li key={edge.id}>
                                <code>
                                    {edge.vertexIds[0]} — {edge.vertexIds[1]}
                                </code>
                            </li>
                        ))}
                    </ul>
                )}

                <p>
                    Incident faces: <strong>{incidentFaces.length}</strong>
                </p>

                {incidentFaces.length > 0 && (
                    <ul className="horizon-list">
                        {incidentFaces.map((face) => (
                            <li key={face.id}>
                                <code>{face.id}</code>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        )
    }

    if (selectedElement.type === 'edge') {
        const edge = allEdges.get(selectedElement.id)

        if (!edge) return null

        const [fromId, toId] = edge.vertexIds
        const from = allVertices.get(fromId)
        const to = allVertices.get(toId)

        if (!from || !to) return null

        const incidentFaces = geometry.faces.filter(
            (face) =>
                face.vertexIds.includes(fromId) &&
                face.vertexIds.includes(toId),
        )

        const horizon = isHorizonEdge(edge)

        return (
            <section className="inspector-section inspector-selected">
                <h3>Selected edge</h3>

                <p className="inspector-point-id">{edge.id}</p>

                <p>
                    Type: <strong>Hull edge</strong>
                </p>

                <p>
                    Current horizon:{' '}
                    <strong>{horizon ? 'Yes' : 'No'}</strong>
                </p>

                <p>
                    Displayed in current phase:{' '}
                    <strong>{isDisplayedEdge(edge.id) ? 'Yes' : 'No'}</strong>
                </p>

                <p>Endpoint vertices:</p>

                <ul className="horizon-list">
                    {[from, to].map((vertex) => (
                        <li key={vertex.id}>
                            <code>{vertex.id}</code>
                            <p className="inspector-coordinates">
                                ({vertex.position.x.toFixed(3)},{' '}
                                {vertex.position.y.toFixed(3)},{' '}
                                {vertex.position.z.toFixed(3)})
                            </p>
                        </li>
                    ))}
                </ul>

                <p>
                    Incident faces: <strong>{incidentFaces.length}</strong>
                </p>

                {incidentFaces.length > 0 && (
                    <ul className="horizon-list">
                        {incidentFaces.map((face) => (
                            <li key={face.id}>
                                <code>{face.id}</code>
                            </li>
                        ))}
                    </ul>
                )}
            </section>
        )
    }

    if (selectedElement.type === 'face') {
        const face = allFaces.get(selectedElement.id)

        if (!face) return null

        const conflicts =
            graph?.faces.find(
                (item) => item.id === face.id,
            )?.pointIds ?? []

        const isVisible = isVisibleFace(face.id)
        const isCreated = isCreatedFace(face.id)

        let status = 'Not part of the displayed hull'

        if (isVisible) status = 'Visible from inserted point'
        else if (isCreated) status = 'Newly created face'
        else if (isDisplayedFace(face.id)) status = 'Part of current hull'

        return (
            <section className="inspector-section inspector-selected">
                <h3>Selected face</h3>

                <p className="inspector-point-id">{face.id}</p>

                <p>
                    Status: <strong>{status}</strong>
                </p>

                <p>
                    Visible in current phase:{' '}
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
    previousSnapshot,
    phase,
    totalSnapshots,
    selectedElement,
    headingLevel = 2,
}) {
    if (!snapshot) return null

    const Heading = `h${headingLevel}`

    const initializationPhase = snapshot.initializationPhase
    const isInitial = snapshot.step === 0 && !initializationPhase

    const geometry = getPhaseGeometry(
        snapshot,
        previousSnapshot,
        phase,
    )

    const point = snapshot.insertedPoint

    const metrics = [
        { label: 'Vertices', value: geometry.vertices.length },
        { label: 'Edges', value: geometry.edges.length },
        { label: 'Faces', value: geometry.faces.length },
        { label: 'Visible faces', value: geometry.visibleFaces.length },
        { label: 'Horizon edges', value: geometry.horizon.length },
        { label: 'Created faces', value: geometry.createdFaces.length },
    ]

    return (
        <section className="step-inspector">
            <div className="panel-heading">
                <div>
                    <span className="section-eyebrow">ALGORITHM STATE</span>
                    <Heading>Iteration inspector</Heading>
                </div>

                <span className="step-counter">
                    {snapshot.step + 1} / {totalSnapshots}
                </span>
            </div>

            <SelectedElementInspector
                snapshot={snapshot}
                previousSnapshot={previousSnapshot}
                phase={phase}
                geometry={geometry}
                selectedElement={selectedElement}
            />


            <section className="inspector-section inspector-processed">
                {initializationPhase ? (
                    <>
                        <h3>Initialization</h3>

                        <p>
                            <strong>{initializationPhase.label}</strong>
                        </p>

                        <p>{initializationPhase.description}</p>

                        {initializationPhase.selectedPointId && (
                            <p>
                                Selected point:{' '}
                                <strong>
                                    {initializationPhase.selectedPointId}
                                </strong>
                            </p>
                        )}

                        {initializationPhase.selectedPointIds?.length > 0 && (
                            <>
                                <p>Selected initial vertices:</p>

                                <ul className="horizon-list">
                                    {initializationPhase.selectedPointIds.map(
                                        (pointId) => (
                                            <li key={pointId}>
                                                <code>{pointId}</code>
                                            </li>
                                        ),
                                    )}
                                </ul>
                            </>
                        )}
                    </>
                ) : isInitial ? (
                    <>
                        <h3>Initial state</h3>
                        <p>
                            All input points are available. The initial
                            tetrahedron has not been constructed yet.
                        </p>
                    </>
                ) : (
                    <>
                        <h3>Processed point</h3>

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

                        {phase && (
                            <p>
                                Current operation:{' '}
                                <strong>{phase.label}</strong>
                            </p>
                        )}
                    </>
                )}
            </section>


            <section className="inspector-section inspector-metrics">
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

            {!isInitial && !initializationPhase && (
                <section className="inspector-section inspector-horizon">
                    <h3>Horizon</h3>

                    {geometry.horizon.length === 0 ? (
                        <p>
                            {phase?.id === 'identify-horizon'
                                ? 'No horizon edges found.'
                                : 'Horizon not currently displayed.'}
                        </p>
                    ) : (
                        <ul className="horizon-list">
                            {geometry.horizon.map((edge, index) => (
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
