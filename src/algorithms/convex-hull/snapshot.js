
function serializePosition(position) {
    return {
        x: position.x,
        y: position.y,
        z: position.z,
    }
}

function serializeVertex(vertex) {
    return {
        id: vertex.id,
        position: serializePosition(vertex.position),
    }
}

function serializeFace(face) {
    const edge = face.edge

    const vertices = [
        edge.origin.id,
        edge.next.origin.id,
        edge.next.next.origin.id,
    ]

    return {
        id: face.id,
        vertexIds: vertices,
    }
}

function serializeEdges(halfEdges) {
    const edges = new Map()

    for (const halfEdge of halfEdges) {
        const from = halfEdge.origin.id
        const to = halfEdge.next.origin.id

        const key = [from, to].sort().join('|')

        if (!edges.has(key)) {
            edges.set(key, {
                id: key,
                vertexIds: [from, to],
            })
        }
    }

    return [...edges.values()]
}

function serializeHorizon(horizon) {
    return horizon.map(edge => {
        // Accept either a half-edge or an already serialized edge.
        if (edge.origin && edge.next) {
            return {
                from: edge.origin.id,
                to: edge.next.origin.id,
            }
        }

        return {
            from: edge.from,
            to: edge.to,
        }
    })
}

export function serializeConflictGraph(graph) {
    if (!graph) return null

    const points = [...graph.pointToFaces].map(([point, faces]) => ({
        id: point.id,
        faceIds: [...faces].map((face) => face.id),
    }))

    const faces = [...graph.faceToPoints].map(([face, points]) => ({
        id: face.id,
        pointIds: [...points].map((point) => point.id),
    }))

    return {
        points,
        faces,
        edgeCount: graph.edgeCount,
    }
}

export function createHullSnapshot({
    hull = null,
    graph = null,
    initializationPhase = null,
    remainingPoints = [],
    processedPoints = [],
    step = null,
    insertedPoint = null,
    inserted = null,
    visibleFaceIds = [],
    visibleFaces = [],
    horizon = [],
    createdFaceIds = [],
}) {
    // Preserve vertices referenced by faces removed during this insertion.
    // They may no longer belong to the current hull.
    const historicalVertices = new Map()

    const hullVertices = hull?.vertices ?? []
    const hullFaces = hull?.faces ?? []
    const hullHalfEdges = hull?.halfEdges ?? []

    for (const face of visibleFaces) {
        let edge = face.edge

        for (let i = 0; i < 3; i++) {
            const vertex = edge.origin

            if (!hullVertices.some(
                active => active.id === vertex.id
            )) {
                historicalVertices.set(vertex.id, vertex)
            }

            edge = edge.next
        }
    }

    const hullVertexIds = new Set(
        hullVertices.map(vertex => vertex.id)
    )

    const nonHullPoints = processedPoints
        .filter(point => !hullVertexIds.has(point.id))
        .map(point => ({
            id: point.id,
            position: serializePosition(point.position),
        }))

    return {
        step,
        initializationPhase,

        vertices: hullVertices.map(vertex => ({
            id: vertex.id,
            position: serializePosition(vertex.position),
        })),

        historicalVertices: [...historicalVertices.values()]
            .map(serializeVertex),

        remainingPoints: remainingPoints.map(point => ({
            id: point.id,
            position: serializePosition(point.position),
        })),

        edges: serializeEdges(hullHalfEdges),
        faces: hullFaces.map(serializeFace),

        nonHullPoints,

        // Faces removed during this insertion.
        visibleFaces: visibleFaces.map(serializeFace),

        insertedPoint: insertedPoint
            ? {
                id: insertedPoint.id,
                position: serializePosition(insertedPoint.position),
            }
            : null,

        inserted,
        visibleFaceIds: [...visibleFaceIds],
        horizon: serializeHorizon(horizon),
        createdFaceIds: [...createdFaceIds],
        conflictGraph: serializeConflictGraph(graph),
    }
}
