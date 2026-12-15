import { describe, it, expect, vi } from 'vitest'
import { orient3d, orient3dFloat } from './orientation.js'
import { exactOrientSign } from './exactOrientation.js'
import { createSeededRandom } from './pointCloud.js'
import { computeConvexHull3D } from '../convex-hull/algorithm.js'
import { validateHull } from '../convex-hull/validateHull.js'

const K = 2 ** 20
const obj = (t) => ({ x: t[0], y: t[1], z: t[2] })

// Random face on the 2^-20 grid, a point on its plane computed in floating
// point, moved 2^-k along x (the family of the F2b audit, rows 25-26).
function nearPlaneCase(rnd, k) {
    const grid = () => [0, 1, 2].map(() => Math.floor(rnd() * K) / K)
    const a = grid(), b = grid(), c = grid()
    const s = rnd(), t = rnd()
    const p = [0, 1, 2].map((j) => a[j] + s * (b[j] - a[j]) + t * (c[j] - a[j]))
    p[0] += 2 ** -k
    return [obj(a), obj(b), obj(c), obj(p)]
}

describe('orient3d (robust sign)', () => {
    const a = { x: 0, y: 0, z: 0 }
    const b = { x: 1, y: 0, z: 0 }
    const c = { x: 0, y: 1, z: 0 }

    it('returns the signs of the plain predicate on easy inputs', () => {
        expect(orient3d(a, b, c, { x: 0, y: 0, z: 1 })).toBe(1)
        expect(orient3d(a, b, c, { x: 0, y: 0, z: -1 })).toBe(-1)
        expect(orient3d(a, b, c, { x: 0.25, y: 0.25, z: 0 })).toBe(0)
    })

    it('returns exactly 0 for exactly coplanar integer points', () => {
        const A = { x: 1, y: 2, z: 3 }
        const B = { x: 4, y: -1, z: 5 }
        const C = { x: -2, y: 7, z: 0 }
        const P = {
            x: A.x + 2 * (B.x - A.x) + 3 * (C.x - A.x),
            y: A.y + 2 * (B.y - A.y) + 3 * (C.y - A.y),
            z: A.z + 2 * (B.z - A.z) + 3 * (C.z - A.z),
        }
        expect(Object.is(orient3d(A, B, C, P), 0)).toBe(true)
    })

    it('counts one orientation test per call, filtered or not', () => {
        const stats = { increment: vi.fn() }
        orient3d(a, b, c, { x: 0, y: 0, z: 1 }, stats)
        orient3d(a, b, c, { x: 0.25, y: 0.25, z: 0 }, stats)
        expect(stats.increment).toHaveBeenCalledTimes(2)
    })

    it('never disagrees with the exact sign near the plane, where the plain predicate does', () => {
        let robustMismatches = 0
        let floatMismatches = 0
        let total = 0
        for (const k of [30, 40, 45, 48, 50, 52, 53]) {
            const rnd = createSeededRandom(1000 + k)
            for (let i = 0; i < 1500; i++) {
                const [A, B, C, P] = nearPlaneCase(rnd, k)
                const exact = exactOrientSign(A, B, C, P)
                if (Math.sign(orient3d(A, B, C, P)) !== exact) robustMismatches++
                if (Math.sign(orient3dFloat(A, B, C, P)) !== exact) floatMismatches++
                total++
            }
        }
        expect(total).toBe(10500)
        expect(robustMismatches).toBe(0)
        // The test is only meaningful if the plain predicate does fail here.
        expect(floatMismatches > 0).toBe(true)
    })
})

describe('hull of noisy near-flat clouds (C13/C14 of the F3.5 probe)', () => {
    const rnd = createSeededRandom(7)
    const flat = Array.from({ length: 20 }, (_, i) => {
        const x = rnd()
        const y = rnd()
        return { id: `p${i}`, position: { x, y, z: 0.1 * x + 0.2 * y } }
    })
    const withApex = [...flat, { id: 'apex', position: { x: 0.5, y: 0.5, z: 5 } }]

    for (const [name, points] of [['flat', flat], ['flat + apex', withApex]]) {
        it(`${name}: 40 permutations give a valid hull and no error`, () => {
            const failures = []
            for (let seed = 1; seed <= 40; seed++) {
                try {
                    const { hull } = computeConvexHull3D(points, {
                        random: createSeededRandom(seed),
                    })
                    const result = validateHull(hull, points)
                    if (!result.valid) failures.push(`seed ${seed}: ${result.errors[0]}`)
                } catch (error) {
                    failures.push(`seed ${seed}: threw ${error.message}`)
                }
            }
            expect(failures.slice(0, 3)).toEqual([])
        })
    }
})