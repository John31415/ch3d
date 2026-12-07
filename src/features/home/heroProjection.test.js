import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { projectHull } from './heroProjection.js'
import { HERO_SIZE, runSeeded } from './homeData.js'

const tetra = {
    vertices: [
        { id: 'a', position: { x: -1, y: -1, z: -1 } },
        { id: 'b', position: { x: 1, y: -1, z: -1 } },
        { id: 'c', position: { x: 0, y: 1, z: -1 } },
        { id: 'd', position: { x: 0, y: 0, z: 1 } },
    ],
    faces: [
        { id: 'f0', vertexIds: ['a', 'c', 'b'] }, // base
        { id: 'f1', vertexIds: ['a', 'b', 'd'] },
        { id: 'f2', vertexIds: ['d', 'b', 'c'] }, // deliberately mixed order
        { id: 'f3', vertexIds: ['c', 'a', 'd'] },
    ],
}

describe('projectHull', () => {
    it('keeps only front faces, independent of vertex order', () => {
        const scene = projectHull(tetra, { yaw: 0, pitch: 0 })
        assert.equal(scene.faces.length, 3)
        assert.ok(!scene.faces.some((f) => f.id === 'f0'))
    })

    it('produces each edge once', () => {
        const scene = projectHull(tetra, { yaw: 0, pitch: 0 })
        assert.equal(scene.edges.length, 6)
        assert.equal(scene.edges.filter((e) => e.hidden).length, 0)
    })

    it('keeps shades within [0, 1]', () => {
        const scene = projectHull(tetra, { yaw: 0.6, pitch: 0.35 })
        for (const face of scene.faces) {
            assert.ok(face.shade >= 0 && face.shade <= 1)
        }
    })

    it('projects the real hero hull: 3h-6 edges, some hidden, some front faces', () => {
        const snapshot = runSeeded(HERO_SIZE).snapshots.at(-1)
        const scene = projectHull(snapshot)
        const h = snapshot.vertices.length

        assert.equal(scene.edges.length, 3 * h - 6)
        assert.ok(scene.faces.length > 0)
        assert.ok(scene.faces.length < snapshot.faces.length)
        assert.ok(scene.edges.some((e) => e.hidden))
        assert.ok(scene.edges.some((e) => !e.hidden))
    })

    it('every visible edge touches a front face (hidden ones never do)', () => {
        const snapshot = runSeeded(HERO_SIZE).snapshots.at(-1)
        const scene = projectHull(snapshot)
        const frontIds = new Set(scene.faces.map((f) => f.id))
        const byEdge = new Map()
        for (const face of snapshot.faces) {
            const ids = face.vertexIds
            for (let i = 0; i < ids.length; i += 1) {
                const a = ids[i]
                const b = ids[(i + 1) % ids.length]
                const key = a < b ? `${a}|${b}` : `${b}|${a}`
                byEdge.set(key, [...(byEdge.get(key) ?? []), face.id])
            }
        }
        for (const edge of scene.edges) {
            const touchesFront = byEdge.get(edge.key).some((id) => frontIds.has(id))
            assert.equal(edge.hidden, !touchesFront)
        }
    })
})
