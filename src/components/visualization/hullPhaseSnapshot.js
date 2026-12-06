export function buildPhaseSnapshot(snapshot, previousSnapshot, phase) {
    if (!snapshot || !previousSnapshot || !phase) {
        return snapshot
    }

    const visibleFaceIds = new Set(
        snapshot.visibleFaceIds ?? [],
    )

    const createdFaceIds = new Set(
        snapshot.createdFaceIds ?? [],
    )

    const retainedFaces = previousSnapshot.faces.filter(
        (face) => !visibleFaceIds.has(face.id),
    )

    const retainedEdgeKeys = new Set()

    retainedFaces.forEach((face) => {
        const ids = face.vertexIds

        for (let i = 0; i < ids.length; i++) {
            const from = ids[i]
            const to = ids[(i + 1) % ids.length]

            retainedEdgeKeys.add(
                [from, to].sort().join('|'),
            )
        }
    })

    const retainedEdges = previousSnapshot.edges.filter(
        (edge) =>
            retainedEdgeKeys.has(
                [...edge.vertexIds].sort().join('|'),
            ),
    )

    const baseSnapshot = {
        ...previousSnapshot,
        insertedPoint: snapshot.insertedPoint,
        remainingPoints: snapshot.remainingPoints ?? [],
        visibleFaces: [],
        visibleFaceIds: [],
        horizon: [],
    }

    switch (phase.id) {
        case 'select-point':
            return baseSnapshot

        case 'detect-visible-faces':
            return {
                ...baseSnapshot,
                visibleFaceIds: snapshot.visibleFaceIds ?? [],
                visibleFaces: snapshot.visibleFaces ?? [],
            }

        case 'remove-visible-faces':
            return {
                ...baseSnapshot,
                faces: retainedFaces,
                edges: retainedEdges,
            }

        case 'identify-horizon':
            return {
                ...baseSnapshot,
                faces: retainedFaces,
                edges: retainedEdges,
                horizon: snapshot.horizon ?? [],
            }

        case 'create-new-faces': {
            const newFaces = snapshot.faces.filter(
                (face) => createdFaceIds.has(face.id),
            )

            return {
                ...snapshot,
                vertices: [
                    ...new Map(
                        [
                            ...previousSnapshot.vertices,
                            ...snapshot.vertices,
                        ].map((vertex) => [vertex.id, vertex]),
                    ).values(),
                ],
                faces: [
                    ...retainedFaces,
                    ...newFaces,
                ],
                visibleFaces: [],
                visibleFaceIds: [],
                horizon: snapshot.horizon ?? [],
            }
        }

        case 'update-structures':
        case 'process-interior-point':
            return snapshot

        case 'check-visibility':
            return baseSnapshot

        default:
            return snapshot
    }
}