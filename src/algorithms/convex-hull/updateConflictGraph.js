
import { isVisibleFrom } from '../geometry/orientation.js'

export function updateConflictGraph({
    graph,
    insertedPoint,
    oldHull,
    newHull,
    visibleFaces,
    horizon,
    stats = null,
}) {
    const oldFaceSet = new Set(oldHull.faces)

    // Collect candidates before deleting the old faces.
    const candidatesByHorizonEdge = horizon.map((edge) => {
        const candidates = new Set([
            ...graph.getConflictingPoints(edge.face),
            ...graph.getConflictingPoints(edge.twin.face),
        ])

        candidates.delete(insertedPoint)

        return candidates
    })

    // Remove the inserted point and all disappearing faces.
    graph.removePoint(insertedPoint, stats)

    for (const face of visibleFaces) {
        graph.removeFace(face, stats)
    }

    // Identify the faces created by this insertion.
    const newFaces = newHull.faces.filter(
        (face) => !oldFaceSet.has(face),
    )

    if (newFaces.length !== horizon.length) {
        throw new Error('New faces do not match horizon edges')
    }

    // Compute conflicts only for the new faces.
    for (let i = 0; i < newFaces.length; i++) {
        const face = newFaces[i]
        const candidates = candidatesByHorizonEdge[i]

        graph.addFace(face)

        const edge = face.edge
        const a = edge.origin.position
        const b = edge.next.origin.position
        const c = edge.next.next.origin.position

        for (const point of candidates) {
            if (!graph.hasPoint(point)) continue

            stats?.increment('conflictChecks')

            if (isVisibleFrom(a, b, c, point.position, stats)) {
                graph.addConflict(point, face, stats)
            }
        }
    }

    return graph
}
