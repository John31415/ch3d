import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { runSeeded } from '../home/homeData.js'
import { orient3d } from '../../algorithms/geometry/orientation.js'

// If every face is stored counter-clockwise seen from outside, then every OTHER
// hull vertex lies on the negative side of the face, and "orient3d > 0" means
// "outside" (= visible), as the Foundations text states.
describe('face orientation convention of the real hull', () => {
    for (const [n, seed] of [[10, 42], [30, 42], [30, 7], [100, 3]]) {
        it(`n = ${n}, seed = ${seed}: all other hull vertices have orient3d < 0`, () => {
            const snap = runSeeded(n, seed).snapshots.at(-1)
            const position = new Map(snap.vertices.map((v) => [v.id, v.position]))
            const used = new Set(snap.faces.flatMap((f) => f.vertexIds))
            assert.ok(snap.faces.length > 0)

            let checked = 0
            for (const face of snap.faces) {
                assert.equal(face.vertexIds.length, 3)
                const [a, b, c] = face.vertexIds.map((id) => position.get(id))
                for (const id of used) {
                    if (face.vertexIds.includes(id)) continue
                    assert.ok(
                        orient3d(a, b, c, position.get(id)) < 0,
                        `face ${face.id}: vertex ${id} is not on the negative side`,
                    )
                    checked++
                }
            }
            assert.ok(checked > 0)
        })
    }
})