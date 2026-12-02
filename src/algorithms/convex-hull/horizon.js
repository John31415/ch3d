export function findHorizonEdges(visibleFaces, stats = null) {
    const visible = new Set(visibleFaces)

    if (visible.size === 0) return []

    const boundaryEdges = []

    for (const face of visible) {
        let edge = face.edge

        do {
            if (!edge.twin) {
                throw new Error('Hull contains an unpaired half-edge')
            }

            if (!visible.has(edge.twin.face)) {
                boundaryEdges.push(edge)
            }

            edge = edge.next
        } while (edge !== face.edge)
    }

    if (boundaryEdges.length === 0) {
        throw new Error('Visible region has no horizon')
    }

    const start = boundaryEdges[0]
    const horizon = []
    const visited = new Set()

    let current = start

    while (true) {
        if (visited.has(current)) {
            if (current !== start) {
                throw new Error('Invalid horizon: cycle closes at wrong edge')
            }

            break
        }

        visited.add(current)
        horizon.push(current)

        let next = current.next

        while (visible.has(next.twin.face)) {
            next = next.twin.next
        }

        current = next

        if (horizon.length > boundaryEdges.length) {
            throw new Error('Invalid horizon traversal')
        }
    }

    if (horizon.length !== boundaryEdges.length) {
        throw new Error('Horizon consists of multiple boundary cycles')
    }

    stats?.increment('horizonEdges', horizon.length)

    return horizon
}