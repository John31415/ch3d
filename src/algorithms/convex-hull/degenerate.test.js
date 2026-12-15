import { describe, it, expect } from 'vitest'
import { computeConvexHull3D } from './algorithm.js'
import { validateHull } from './validateHull.js'
import { createSeededRandom } from '../geometry/pointCloud.js'

const toPoints = (coords, prefix = 'p') =>
    coords.map(([x, y, z], i) => ({ id: `${prefix}${i}`, position: { x, y, z } }))

function failuresOver(points, seeds) {
    const failures = []
    for (let seed = 1; seed <= seeds; seed++) {
        try {
            const { hull } = computeConvexHull3D(points, { random: createSeededRandom(seed) })
            const result = validateHull(hull, points)
            if (!result.valid) failures.push(`seed ${seed}: ${result.errors[0]}`)
        } catch (error) {
            failures.push(`seed ${seed}: threw ${error.message}`)
        }
    }
    return failures
}

describe('degenerate inputs with the exact predicate', () => {
    it('does not call a tiny but non-degenerate tetrahedron collinear (cross underflows in floating point)', () => {
        // In double precision the z-component of cross((1e-200,0,0),(0,1e-200,0))
        // is 1e-400, which underflows to 0.
        const points = toPoints([[0, 0, 0], [1e-200, 0, 0], [0, 1e-200, 0], [0, 0, 1e-200]])
        const { hull } = computeConvexHull3D(points, { random: createSeededRandom(1) })
        expect(hull.faces.length).toBe(4)
        expect(validateHull(hull, points).errors).toEqual([])
    })

    it('handles duplicated points with non-dyadic decimal coordinates', () => {
        const rnd = createSeededRandom(21)
        const base = Array.from({ length: 15 }, () => [rnd(), rnd(), rnd()])
        const coords = [...base, ...base.slice(0, 6)]
        expect(failuresOver(toPoints(coords), 30).slice(0, 3)).toEqual([])
    })

    it('handles a scaled cube with points on a face and on an edge (decimals)', () => {
        const coords = []
        for (const x of [0, 0.1]) for (const y of [0, 0.1]) for (const z of [0, 0.1]) coords.push([x, y, z])
        coords.push([0.05, 0.05, 0], [0.05, 0, 0])
        expect(failuresOver(toPoints(coords), 30).slice(0, 3)).toEqual([])
    })
})