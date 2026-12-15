import { describe, it, expect } from 'vitest'
import { computeConvexHull3D } from './algorithm.js'
import { createTetrahedron } from './tetrahedron.js'
import { initializeConflictGraph } from './conflictGraph.js'
import { insertPoint } from './insertion.js'
import { validateHull, validateConflictGraph } from './validateHull.js'
import { createSeededRandom } from '../geometry/pointCloud.js'
import { exactOrientSign } from '../geometry/exactOrientation.js'

const GRID = 2 ** 10
function gridPoints(n, seed) {
    const rnd = createSeededRandom(seed)
    return Array.from({ length: n }, (_, i) => ({
        id: `p${i}`,
        position: {
            x: Math.floor(rnd() * GRID) / GRID,
            y: Math.floor(rnd() * GRID) / GRID,
            z: Math.floor(rnd() * GRID) / GRID,
        },
    }))
}
const toPoints = (coords) =>
    coords.map(([x, y, z], i) => ({ id: `p${i}`, position: { x, y, z } }))

describe('validateHull (exact oracle)', () => {
    for (const seed of [1, 2, 3, 4, 5, 6, 7, 8]) {
        it(`accepts the final hull of 30 random points, seed ${seed}`, () => {
            const points = gridPoints(30, seed)
            const { hull } = computeConvexHull3D(points, { random: createSeededRandom(seed + 100) })
            const result = validateHull(hull, points)
            expect(result.errors).toEqual([])
            expect(result.coplanarPairs).toBe(0)
            expect(result.F).toBe(2 * result.V - 4)
        })
    }

    for (const seed of [11, 12, 13, 14]) {
        it(`keeps hull and conflict graph exact after every insertion, seed ${seed}`, () => {
            const points = gridPoints(25, seed)
            const first = points.slice(0, 4)
            const [a, b, c, d] = first.map((p) => p.position)
            expect(exactOrientSign(a, b, c, d)).not.toBe(0)

            let hull = createTetrahedron(first)
            const graph = initializeConflictGraph(hull, points.slice(4))
            const log = []
            for (let i = 4; i < points.length; i++) {
                hull = insertPoint(hull, points[i], graph)
                const hv = validateHull(hull, points.slice(0, i + 1))
                const gv = validateConflictGraph(hull, graph, points.slice(i + 1))
                log.push(...hv.errors.map((e) => `step ${i} hull: ${e}`))
                log.push(...gv.errors.map((e) => `step ${i} graph: ${e}`))
            }
            expect(log.slice(0, 5)).toEqual([])
        })
    }

    it('accepts the cube with coplanar neighbours but rejects them when asked', () => {
        const coords = []
        for (const x of [0, 2]) for (const y of [0, 2]) for (const z of [0, 2]) coords.push([x, y, z])
        const points = toPoints(coords)
        const { hull } = computeConvexHull3D(points, { random: createSeededRandom(3) })
        const ok = validateHull(hull, points)
        expect(ok.errors).toEqual([])
        expect(ok.F).toBe(12)
        expect(ok.coplanarPairs).toBe(6)
        const strict = validateHull(hull, points, { allowCoplanarNeighbors: false })
        expect(strict.valid).toBe(false)
    })

    it('detects a point outside the hull', () => {
        const points = gridPoints(20, 5)
        const { hull } = computeConvexHull3D(points, { random: createSeededRandom(5) })
        const outside = { id: 'out', position: { x: 5, y: 5, z: 5 } }
        const result = validateHull(hull, [...points, outside])
        expect(result.valid).toBe(false)
        expect(result.errors.some((e) => e.includes('strictly outside'))).toBe(true)
    })
})