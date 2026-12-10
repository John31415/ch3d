import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

const P = (list) => list.map(([x, y, z], i) => ({ id: `p${i}`, position: { x, y, z } }))
const TETRA = [[0, 0, 0], [2, 0, 0], [0, 2, 0], [0, 0, 2]]
const UNIT_TETRA = [[0, 0, 0], [1, 0, 0], [0, 1, 0], [0, 0, 1]]
const CUBE = [
    [0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0],
    [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1],
]

// `observed`: result of 300 runs, one per insertion order (seeds 1..300 of
// createSeededRandom), as "F<faces> V<vertices> x<runs>". Re-checked by a test.
export const DEGENERACY_CASES = [
    {
        id: 'duplicate',
        input: 'Unit tetrahedron plus a copy of one vertex',
        points: P([...UNIT_TETRA, [0, 0, 0]]),
        observed: ['F4 V4 \u00d7300'],
    },
    {
        id: 'cube',
        input: 'The 8 vertices of the unit cube',
        points: P(CUBE),
        observed: ['F12 V8 \u00d7300'],
    },
    {
        id: 'cube-centre',
        input: 'The cube plus its centre',
        points: P([...CUBE, [0.5, 0.5, 0.5]]),
        observed: ['F12 V8 \u00d7300'],
    },
    {
        id: 'on-face',
        input: 'Tetrahedron (0,0,0) (2,0,0) (0,2,0) (0,0,2) plus (0.5, 0.5, 0), inside the face z = 0',
        points: P([...TETRA, [0.5, 0.5, 0]]),
        observed: ['F6 V5 \u00d7237', 'F4 V4 \u00d763'],
    },
    {
        id: 'on-edge',
        input: 'The same tetrahedron plus (1, 0, 0), on an edge',
        points: P([...TETRA, [1, 0, 0]]),
        observed: ['F6 V5 \u00d7209', 'F4 V4 \u00d791'],
    },
    {
        id: 'coplanar-outside',
        input: 'The same tetrahedron plus (3, 3, 0): coplanar with a face, outside it',
        points: P([...TETRA, [3, 3, 0]]),
        observed: ['F6 V5 \u00d7300'],
    },
    {
        id: 'all-coplanar',
        input: 'Five points in the plane z = 0',
        points: P([[0, 0, 0], [1, 0, 0], [0, 1, 0], [1, 1, 0], [2, 2, 0]]),
        observed: ['error: All points are coplanar \u00d7300'],
    },
    {
        id: 'collinear',
        input: 'Four points on a line',
        points: P([[0, 0, 0], [1, 0, 0], [2, 0, 0], [3, 0, 0]]),
        observed: ['error: All points are collinear \u00d7300'],
    },
]

// "F<faces> V<vertices>" of the hull computed with one insertion order, or the
// error message if the algorithm throws.
export function signature(points, seed) {
    try {
        const { hull } = computeConvexHull3D(points, { random: createSeededRandom(seed) })
        const used = new Set(
            hull.faces.flatMap((f) => [
                f.edge.origin.id, f.edge.next.origin.id, f.edge.next.next.origin.id,
            ]),
        )
        return `F${hull.faces.length} V${used.size}`
    } catch (e) {
        return `error: ${e.message}`
    }
}

// Same format as `observed`, most frequent first.
export function tally(points, runs = 300) {
    const counts = new Map()
    for (let seed = 1; seed <= runs; seed++) {
        const key = signature(points, seed)
        counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return [...counts].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} \u00d7${n}`)
}