import { orient3d } from '../geometry/orientation.js'
import {
    createVertex,
    createFace,
    connectTwins,
} from '../geometry/halfEdge.js'

const FACE_CONFIGURATIONS = [
    [0, 1, 2, 3],
    [0, 3, 1, 2],
    [0, 2, 3, 1],
    [1, 3, 2, 0],
]

export function createTetrahedron(points) {
    if (points.length !== 4) {
        throw new Error('A tetrahedron requires exactly 4 points')
    }

    const ids = new Set(points.map((point) => point.id))

    if (ids.size !== 4) {
        throw new Error('Tetrahedron vertex IDs must be unique')
    }

    const vertices = points.map(({ id, position }) =>
        createVertex(id, position),
    )

    const faces = []
    const halfEdges = []

    for (const [ia, ib, ic, opposite] of FACE_CONFIGURATIONS) {
        let a = vertices[ia]
        let b = vertices[ib]
        let c = vertices[ic]
        const d = vertices[opposite]

        const orientation = orient3d(
            a.position,
            b.position,
            c.position,
            d.position,
        )

        if (orientation === 0) {
            throw new Error('The four points must not be coplanar')
        }

        // The opposite vertex must lie in the negative half-space.
        if (orientation > 0) {
            ;[b, c] = [c, b]
        }

        const { face, edges } = createFace(
            `f${faces.length}`,
            [a, b, c],
        )

        faces.push(face)
        halfEdges.push(...edges)
    }

    connectTwins(halfEdges, { requireClosed: true })

    return {
        vertices,
        faces,
        halfEdges,
    }
}