import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { buildMesh } from './halfEdgeMesh.js'
import { groupsByFace, groupsByEdge } from './doubleCount.js'

const mesh = buildMesh()
const all = mesh.halfEdges.map((e) => e.id).sort()

describe('double counting of half-edges', () => {
    it('groups of 3 by face and groups of 2 by edge partition the same 84 half-edges', () => {
        const byFace = groupsByFace(mesh)
        const byEdge = groupsByEdge(mesh)
        assert.equal(byFace.length, 28)
        assert.equal(byEdge.length, 42)
        assert.ok(byFace.every((g) => g.length === 3))
        assert.ok(byEdge.every((g) => g.length === 2))
        assert.deepEqual(byFace.flat().sort(), all)
        assert.deepEqual(byEdge.flat().sort(), all)
        assert.equal(3 * byFace.length, 2 * byEdge.length)
    })

    it('each edge group is a twin pair', () => {
        for (const [a, b] of groupsByEdge(mesh)) {
            assert.equal(mesh.byId.get(a).twin.id, b)
        }
    })
})