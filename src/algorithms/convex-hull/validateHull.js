import { exactOrientSign, exactCollinear } from '../geometry/exactOrientation.js'

const cycle = (face) => [face.edge, face.edge.next, face.edge.next.next]

// Checks a hull against the input points, exactly. Coplanar neighbouring
// faces are allowed by default: the implementation does not merge them
// (de Berg lines 12-13 never run).
export function validateHull(hull, points, { allowCoplanarNeighbors = true } = {}) {
    const errors = []
    const fail = (message) => errors.push(message)
    const faces = hull.faces
    const faceSet = new Set(faces)
    const edgeSet = new Set(hull.halfEdges)

    // --- half-edge structure ---
    for (const face of faces) {
        if (face.edge.next.next.next !== face.edge) {
            fail(`${face.id}: boundary loop is not a triangle`)
            continue
        }
        for (const e of cycle(face)) {
            if (e.face !== face) fail(`${e.id}: wrong face`)
            if (!edgeSet.has(e)) fail(`${e.id}: missing from hull.halfEdges`)
            if (!e.twin) {
                fail(`${e.id}: no twin`)
                continue
            }
            if (e.twin.twin !== e) fail(`${e.id}: twin is not an involution`)
            if (e.twin.origin.id !== e.next.origin.id) fail(`${e.id}: twin origin mismatch`)
            if (e.twin.next.origin.id !== e.origin.id) fail(`${e.id}: twin destination mismatch`)
            if (!faceSet.has(e.twin.face)) fail(`${e.id}: twin face not in hull`)
        }
    }
    if (hull.halfEdges.length !== 3 * faces.length) {
        fail(`half-edge count ${hull.halfEdges.length} != 3 * faces ${faces.length}`)
    }
    if (errors.length > 0) return { valid: false, errors }

    // --- vertices and Euler ---
    const used = new Map()
    for (const face of faces) for (const e of cycle(face)) used.set(e.origin.id, e.origin)
    const V = used.size
    const F = faces.length
    const E = hull.halfEdges.length / 2
    if (hull.vertices.length !== V) fail(`hull.vertices has ${hull.vertices.length}, faces use ${V}`)
    if (V - E + F !== 2) fail(`Euler: V - E + F = ${V - E + F}, expected 2`)

    const byId = new Map(points.map((p) => [p.id, p]))
    for (const [id, vertex] of used) {
        const p = byId.get(id)
        if (!p) fail(`vertex ${id} is not an input point`)
        else if (
            p.position.x !== vertex.position.x ||
            p.position.y !== vertex.position.y ||
            p.position.z !== vertex.position.z
        ) fail(`vertex ${id}: position differs from the input`)
    }

    // --- geometry (exact) ---
    let coplanarDirected = 0
    for (const face of faces) {
        const [a, b, c] = cycle(face).map((e) => e.origin.position)
        if (exactCollinear(a, b, c)) fail(`${face.id}: zero-area face`)
        for (const p of points) {
            if (exactOrientSign(a, b, c, p.position) > 0) {
                fail(`${face.id}: point ${p.id} lies strictly outside`)
                break
            }
        }
        for (const e of cycle(face)) {
            const opposite = e.twin.next.next.origin.position
            if (exactOrientSign(a, b, c, opposite) === 0) coplanarDirected++
        }
    }
    const coplanarPairs = coplanarDirected / 2
    if (!allowCoplanarNeighbors && coplanarPairs > 0) {
        fail(`${coplanarPairs} pairs of neighbouring faces are coplanar`)
    }

    return { valid: errors.length === 0, errors, V, E, F, coplanarPairs }
}

// The graph must equal the exact visibility relation between the pending
// points and the faces of the hull.
export function validateConflictGraph(hull, graph, remainingPoints) {
    const errors = []
    const faceSet = new Set(hull.faces)

    for (const face of graph.faceToPoints.keys()) {
        if (!faceSet.has(face)) errors.push(`graph has a node for a removed face ${face.id}`)
    }
    for (const face of hull.faces) {
        if (!graph.faceToPoints.has(face)) errors.push(`face ${face.id} has no graph node`)
    }
    const pending = new Set(remainingPoints)
    for (const point of graph.pointToFaces.keys()) {
        if (!pending.has(point)) errors.push(`graph has a node for inserted point ${point.id}`)
    }

    for (const point of remainingPoints) {
        const seen = graph.pointToFaces.get(point) ?? new Set()
        for (const face of hull.faces) {
            const [a, b, c] = cycle(face).map((e) => e.origin.position)
            const visible = exactOrientSign(a, b, c, point.position) > 0
            const inGraph = seen.has(face)
            const inReverse = graph.faceToPoints.get(face)?.has(point) ?? false
            if (visible !== inGraph) {
                errors.push(`${point.id}/${face.id}: visible=${visible}, in graph=${inGraph}`)
            }
            if (inGraph !== inReverse) errors.push(`${point.id}/${face.id}: asymmetric edge`)
        }
    }
    return { valid: errors.length === 0, errors }
}