import { createVertex, createFace, connectTwins } from '../../algorithms/geometry/halfEdge.js'
import { buildHull } from './visibility3d.js'

// Half-edge mesh of the reference hull (Fig. 4.1 / 5.1), built with the real
// geometry/halfEdge.js. `requireClosed` makes it throw if any edge lacks a twin.
export function buildMesh(hull = buildHull()) {
    const vertices = new Map(
        [...hull.positions].map(([id, p]) => [id, createVertex(id, p)]),
    )
    const faceRecords = hull.faces.map((f) =>
        createFace(f.id, f.ids.map((id) => vertices.get(id))),
    )
    const halfEdges = faceRecords.flatMap((r) => r.edges)
    connectTwins(halfEdges, { requireClosed: true })
    return {
        hull,
        vertices,
        faces: new Map(faceRecords.map((r) => [r.face.id, r.face])),
        halfEdges,
        byId: new Map(halfEdges.map((e) => [e.id, e])),
    }
}

export const destination = (e) => e.next.origin

// One step around the origin vertex of e. Seen from outside the hull this turns
// clockwise (checked by a test, not assumed).
export const rotate = (e) => e.twin.next

// Outgoing half-edges of v in rotation order, starting at v.outgoingHalfEdge.
// The length is the degree of v.
export function outgoing(v) {
    const start = v.outgoingHalfEdge
    const cycle = []
    let e = start
    do {
        cycle.push(e)
        if (cycle.length > 1000) throw new Error(`Star of ${v.id} does not close`)
        e = rotate(e)
    } while (e !== start)
    return cycle
}

// The three half-edges of a face, following `next`.
export function faceCycle(face) {
    const start = face.edge
    return [start, start.next, start.next.next]
}