import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { computeConvexHull3D } from './algorithm.js'
import {
    createSeededRandom,
    generateRandomPointCloud,
} from '../geometry/pointCloud.js'
import { isVisibleFrom } from '../geometry/orientation.js'
import { horizonConflicts, phaseCounters } from './horizonConflicts.js'

function run(n, seed) {
    const points = generateRandomPointCloud(n, {
        random: createSeededRandom(seed),
    })
    return computeConvexHull3D(points, {
        random: createSeededRandom(seed ^ 0x9E3779B9),
    })
}

function positionsOf(snapshot) {
    const map = new Map()
    for (const v of snapshot.vertices) map.set(v.id, v.position)
    for (const v of snapshot.historicalVertices) map.set(v.id, v.position)
    return map
}

const CASES = [[12, 1], [30, 42], [30, 7], [60, 123]]

describe('horizonConflicts', () => {
    it('returns [] for interior points and initialization snapshots', () => {
        const { snapshots } = run(30, 42)
        assert.deepEqual(horizonConflicts(snapshots[0], null), [])
        assert.deepEqual(horizonConflicts(snapshots[1], snapshots[0]), [])
        for (let k = 1; k < snapshots.length; k++) {
            const s = snapshots[k]
            if (s.step > 0 && s.inserted === false) {
                assert.equal(horizonConflicts(s, snapshots[k - 1]).length, 0)
            }
        }
    })

    it('describes every horizon edge on real runs', () => {
        for (const [n, seed] of CASES) {
            const { snapshots } = run(n, seed)
            let exterior = 0
            for (let k = 1; k < snapshots.length; k++) {
                const s = snapshots[k]
                if (s.inserted !== true) continue
                exterior++
                const edges = horizonConflicts(s, snapshots[k - 1])
                assert.equal(edges.length, s.horizon.length)
                assert.equal(edges.length, s.createdFaceIds.length)
                for (const e of edges) {
                    assert.ok(e.f1 !== null && e.f2 !== null)
                    assert.ok(e.f1 !== e.f2)
                    assert.ok(s.visibleFaceIds.includes(e.f1))
                    assert.ok(s.visibleFaceIds.includes(e.f2) === false)
                    assert.ok(e.newFaceId !== null)
                    assert.ok(e.union.includes(s.insertedPoint.id))
                    assert.ok(e.candidates.includes(s.insertedPoint.id) === false)
                    assert.equal(e.candidates.length, e.union.length - 1)
                }
            }
            assert.ok(exterior > 0)
        }
    })

    it('new conflict lists are inside P(e) and equal the brute force', () => {
        for (const [n, seed] of CASES) {
            const { snapshots } = run(n, seed)
            for (let k = 1; k < snapshots.length; k++) {
                const s = snapshots[k]
                if (s.inserted !== true) continue
                const positions = positionsOf(s)
                for (const e of horizonConflicts(s, snapshots[k - 1])) {
                    const allowed = new Set(e.candidates)
                    for (const id of e.newList) {
                        assert.ok(allowed.has(id), `${id} not in P(e)`)
                    }

                    const face = s.faces.find((f) => f.id === e.newFaceId)
                    const [a, b, c] = face.vertexIds.map((id) => positions.get(id))
                    const expected = s.remainingPoints
                        .filter((p) => isVisibleFrom(a, b, c, p.position))
                        .map((p) => p.id)
                        .sort()
                    assert.deepEqual([...e.newList].sort(), expected)
                }
            }
        }
    })

    it('computes the counters of lines 7, 9 and 17', () => {
        const { snapshots } = run(30, 42)
        const k = snapshots.findIndex((s) => s.inserted === true)
        const s = snapshots[k]
        const counters = phaseCounters(s, snapshots[k - 1])
        assert.equal(counters.visibleFaces, s.visibleFaceIds.length)
        assert.equal(counters.horizonEdges, s.horizon.length)
        const edges = horizonConflicts(s, snapshots[k - 1])
        assert.equal(
            counters.candidates,
            edges.reduce((sum, e) => sum + e.candidates.length, 0),
        )
        assert.ok(counters.newConflicts <= counters.candidates)
    })
})
