import { describe, it, expect } from 'vitest'
import { computeConvexHull3D } from './algorithm.js'
import { validateHull } from './validateHull.js'
import { createSeededRandom } from '../geometry/pointCloud.js'

const P = (l) => l.map(([x, y, z], i) => ({ id: `p${i}`, position: { x, y, z } }))
const TETRA = [[0, 0, 0], [2, 0, 0], [0, 2, 0], [0, 0, 2]]
const CUBE = []
for (const x of [0, 1]) for (const y of [0, 1]) for (const z of [0, 1]) CUBE.push([x, y, z])

const ACCEPTED = {
    duplicate: P([...TETRA, [0, 0, 0]]),
    cube: P(CUBE),
    'cube + centre': P([...CUBE, [0.5, 0.5, 0.5]]),
    'on face': P([...TETRA, [0.5, 0.5, 0]]),
    'on edge': P([...TETRA, [1, 0, 0]]),
    'coplanar, outside the face': P([...TETRA, [3, 3, 0]]),
}

function vertexIds(hull) {
    return new Set(hull.faces.flatMap((f) => [
        f.edge.origin.id, f.edge.next.origin.id, f.edge.next.next.origin.id,
    ]))
}

describe('accepted degenerate classes give an exactly valid triangulation', () => {
    for (const [name, points] of Object.entries(ACCEPTED)) {
        it(`${name}: 100 insertion orders`, () => {
            const failures = []
            for (let seed = 1; seed <= 100; seed++) {
                const { hull } = computeConvexHull3D(points, { random: createSeededRandom(seed) })
                const v = validateHull(hull, points)
                if (!v.valid) failures.push(`seed ${seed}: ${v.errors[0]}`)
                else if (v.F !== 2 * v.V - 4) failures.push(`seed ${seed}: F=${v.F}, V=${v.V}`)
            }
            expect(failures.slice(0, 3)).toEqual([])
        })
    }
})

describe('a point on the boundary is a vertex iff it is among the initial four', () => {
    for (const name of ['on face', 'on edge']) {
        it(name, () => {
            const mismatches = []
            for (let seed = 1; seed <= 300; seed++) {
                const r = computeConvexHull3D(ACCEPTED[name], { random: createSeededRandom(seed) })
                const initial = r.initialTetrahedronIds.includes('p4')
                const vertex = vertexIds(r.hull).has('p4')
                if (initial !== vertex) mismatches.push(seed)
            }
            expect(mismatches).toEqual([])
        })
    }
})