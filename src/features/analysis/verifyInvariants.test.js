import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { verifyInvariants } from './verifyInvariants.js'
import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { validateConflictGraph } from '../../algorithms/convex-hull/validateHull.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

const cube = () => {
    const pts = []
    let k = 0
    for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
        pts.push({ id: `p${k++}`, position: { x, y, z } })
    }
    pts.push({ id: 'c', position: { x: 0, y: 0, z: 0 } })
    return pts
}

describe('verifyInvariants', () => {
    it('holds at every stage for n=30, seed 42', () => {
        const out = verifyInvariants({ pointCount: 30, seed: 42 })
        assert.equal(out.allValid, true)
        assert.equal(out.rows.length, 27)
        assert.equal(out.rows[0].r, 4)
        assert.equal(out.rows.at(-1).r, 30)
        assert.equal(out.rows.at(-1).pending, 0)
    })

    it('holds across several seeds', () => {
        for (const seed of [0, 1, 2, 3, 4]) {
            const out = verifyInvariants({ pointCount: 40, seed })
            assert.equal(out.allValid, true, `seed ${seed}`)
        }
    })

    it('holds for the degenerate cube plus centre under many orders (H7)', () => {
        for (let seed = 0; seed < 40; seed++) {
            const out = verifyInvariants({ pointCount: 9, seed, points: cube() })
            assert.equal(out.allValid, true, `order ${seed}`)
        }
    })

    it('the oracle detects an inconsistent pending set', () => {
        let verdict = null
        computeConvexHull3D(cube(), {
            random: createSeededRandom(3),
            onStep: ({ index, hull, graph, remainingPoints }) => {
                if (index === -1) {
                    assert.ok(remainingPoints.length > 0)
                    verdict = validateConflictGraph(hull, graph, remainingPoints.slice(1)).valid
                }
            },
        })
        assert.equal(verdict, false)
    })
})