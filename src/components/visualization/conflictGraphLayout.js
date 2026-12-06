
const MIN_HEIGHT = 240
const MAX_HEIGHT = 420
const NODE_MARGIN = 24

export function buildGraphLayout(graph) {
    const points = graph?.points ?? []
    const faces = graph?.faces ?? []

    const pointPositions = new Map()
    const facePositions = new Map()

    const maxNodes = Math.max(points.length, faces.length)

    const height = Math.min(
        MAX_HEIGHT,
        Math.max(MIN_HEIGHT, maxNodes * 28 + NODE_MARGIN * 2),
    )

    const getY = (index, count) => {
        if (count <= 1) return height / 2

        const availableHeight = height - NODE_MARGIN * 2

        return NODE_MARGIN + (index / (count - 1)) * availableHeight
    }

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
