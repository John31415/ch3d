
import {
    createVertex,
    createFace,
    connectTwins,
} from '../geometry/halfEdge.js'

import { findVisibleFaces } from './visibility.js'
import { findHorizonEdges } from './horizon.js'
import { updateConflictGraph } from './updateConflictGraph.js'

export function insertPoint(
    hull,
    point,
    graph = null,
    stats = null,
    precomputedVisibleFaces = null,
    precomputedHorizon = null,
    onStage = null,
) {
    if (hull.vertices.some((vertex) => vertex.id === point.id)) {
        throw new Error(`Duplicate vertex ID: ${point.id}`)
    }

    const visibleFaces = precomputedVisibleFaces
        ?? findVisibleFaces(hull, point, stats)

    // The point is inside or on the boundary of the current hull.
    if (visibleFaces.length === 0) {
        graph?.removePoint(point, stats)
        onStage?.('conflicts-removed')
        return hull
    }

    stats?.increment('removedFaces', visibleFaces.length)

    const horizon = precomputedHorizon
        ?? findHorizonEdges(visibleFaces, stats)
    const visibleSet = new Set(visibleFaces)

    const newVertex = createVertex(point.id, point.position)

    const retainedFaces = hull.faces.filter(
        (face) => !visibleSet.has(face),
    )

    const newFaces = []
    const newHalfEdges = []

    let nextFaceIndex = hull.faces.reduce((max, face) => {
        const match = /^f(\d+)$/.exec(face.id)
        return match ? Math.max(max, Number(match[1])) : max
    }, -1) + 1

    for (const edge of horizon) {
        const destination = edge.next.origin

        const { face, edges } = createFace(
            `f${nextFaceIndex++}`,
            [edge.origin, destination, newVertex],
        )

        newFaces.push(face)
        stats?.increment('createdFaces')
        newHalfEdges.push(...edges)
    }

    const faces = [...retainedFaces, ...newFaces]

    const retainedHalfEdges = hull.halfEdges.filter(
        (edge) => !visibleSet.has(edge.face),
    )

    const halfEdges = [...retainedHalfEdges, ...newHalfEdges]

    // Rebuild all twin relationships from the active half-edges.
    for (const edge of halfEdges) {
        edge.twin = null
    }

    connectTwins(halfEdges, { requireClosed: true })

    // Repair outgoing references.
    const vertices = [...hull.vertices, newVertex]

    for (const vertex of vertices) {
        vertex.outgoingHalfEdge = null
    }

    for (const edge of halfEdges) {
        if (!edge.origin.outgoingHalfEdge) {
            edge.origin.outgoingHalfEdge = edge
        }
    }

    const activeVertices = new Set(
        halfEdges.map((edge) => edge.origin),
    )

    const newHull = {
        vertices: vertices.filter((vertex) => activeVertices.has(vertex)),
        faces,
        halfEdges,
    }

    // Update conflicts after the new topology has been constructed.
    if (graph) {
        updateConflictGraph({
            graph,
            insertedPoint: point,
            oldHull: hull,
            newHull,
            visibleFaces,
            horizon,
            stats,
            onStage,
        })
    }

    return newHull
}
