
const NODE_SPACING = 56
const MIN_HEIGHT = 240

export function buildGraphLayout(graph) {
    const points = graph?.points ?? []
    const faces = graph?.faces ?? []

    const pointPositions = new Map()
    const facePositions = new Map()

    const height = Math.max(
        MIN_HEIGHT,
        Math.max(points.length, faces.length) * NODE_SPACING + 48,
    )

    const getY = (index, count) =>
        height / 2 + (index - (count - 1) / 2) * NODE_SPACING

    points.forEach((point, index) => {
        pointPositions.set(point.id, {
            x: 170,
            y: getY(index, points.length),
        })
    })

    faces.forEach((face, index) => {
        facePositions.set(face.id, {
            x: 590,
            y: getY(index, faces.length),
        })
    })

    const edges = []

    points.forEach((point) => {
        const source = pointPositions.get(point.id)

        point.faceIds.forEach((faceId) => {
            const target = facePositions.get(faceId)

            if (!target) return

            edges.push({
                id: `${point.id}|${faceId}`,
                pointId: point.id,
                faceId,
                source,
                target,
            })
        })
    })

    const degrees = new Map()

    for (const edge of edges) {
        degrees.set(
            edge.pointId,
            (degrees.get(edge.pointId) ?? 0) + 1,
        )
        degrees.set(
            edge.faceId,
            (degrees.get(edge.faceId) ?? 0) + 1,
        )
    }

    const maxDegree = Math.max(0, ...degrees.values())

    return {
        points,
        faces,
        edges,
        pointPositions,
        facePositions,
        height,
        maxDegree,
    }
}
