// Pure helpers over plain snapshot data (see snapshot.js). For an exterior
// insertion they rebuild, per horizon edge e, the sets of lines 16-19 of the
// book's CONVEXHULL: f1 and f2 (the two faces incident on e in the old hull),
// P(f1), P(f2), their union, and the final conflict list of the new face.

function hasDirectedEdge(face, from, to) {
    const ids = face.vertexIds
    return ids.some(
        (id, i) => id === from && ids[(i + 1) % ids.length] === to,
    )
}

function listFor(graph, faceId) {
    const node = graph?.faces.find((face) => face.id === faceId)
    return node ? [...node.pointIds] : []
}

// `snapshot` is the state after the insertion, `previousSnapshot` the state
// before it. Returns [] for interior points and for initialization snapshots.
export function horizonConflicts(snapshot, previousSnapshot) {
    if (!snapshot || !previousSnapshot || snapshot.inserted !== true) {
        return []
    }

    const insertedId = snapshot.insertedPoint.id
    const visible = new Set(snapshot.visibleFaceIds)
    const created = new Set(snapshot.createdFaceIds)

    return snapshot.horizon.map(({ from, to }) => {
        const forward = previousSnapshot.faces.find(
            (face) => hasDirectedEdge(face, from, to),
        ) ?? null
        const backward = previousSnapshot.faces.find(
            (face) => hasDirectedEdge(face, to, from),
        ) ?? null
        const sides = [forward, backward]

        const f1 = sides.find((face) => face && visible.has(face.id)) ?? null
        const f2 = sides.find((face) => face && visible.has(face.id) === false) ?? null

        const p1 = f1 ? listFor(previousSnapshot.conflictGraph, f1.id) : []
        const p2 = f2 ? listFor(previousSnapshot.conflictGraph, f2.id) : []

        // Book: P(e) = P(f1) u P(f2), which still contains the inserted point.
        const union = [...new Set([...p1, ...p2])]
        // Code: the inserted point is discarded before testing.
        const candidates = union.filter((id) => id !== insertedId)

        const newFace = snapshot.faces.find(
            (face) =>
                created.has(face.id) &&
                face.vertexIds.includes(from) &&
                face.vertexIds.includes(to),
        ) ?? null

        return {
            from,
            to,
            f1: f1 ? f1.id : null,
            f2: f2 ? f2.id : null,
            p1,
            p2,
            union,
            candidates,
            newFaceId: newFace ? newFace.id : null,
            newList: newFace ? listFor(snapshot.conflictGraph, newFace.id) : [],
        }
    })
}

// Live numbers for lines 7, 9 and 17 of the pseudocode.
export function phaseCounters(snapshot, previousSnapshot) {
    const edges = horizonConflicts(snapshot, previousSnapshot)
    return {
        visibleFaces: snapshot?.visibleFaceIds?.length ?? 0,
        horizonEdges: snapshot?.horizon?.length ?? 0,
        candidates: edges.reduce((sum, e) => sum + e.candidates.length, 0),
        newConflicts: edges.reduce((sum, e) => sum + e.newList.length, 0),
    }
}
