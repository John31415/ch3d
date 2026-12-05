function serializePosition(position) {
    return {
        x: position.x,
        y: position.y,
        z: position.z,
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

function serializeConflictGraph(graph) {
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
    hull,
    graph = null,
    remainingPoints = [],
    step = null,
    insertedPoint = null,
    inserted = null,
    visibleFaceIds = [],
    visibleFaces = [],
    horizon = [],
    createdFaceIds = [],
}) {
    return {
        step,
        vertices: hull.vertices.map((vertex) => ({
            id: vertex.id,
            position: serializePosition(vertex.position),
        })),
        remainingPoints: remainingPoints.map((point) => ({
            id: point.id,
            position: serializePosition(point.position),
        })),
        edges: serializeEdges(hull.halfEdges),
        faces: hull.faces.map(serializeFace),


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
