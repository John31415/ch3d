import assert from 'node:assert/strict'
import { describe, it, expect } from 'vitest'

import { buildGraphLayout } from './conflictGraphLayout.js'

describe('buildGraphLayout', () => {
    it('returns an empty layout for an empty graph', () => {
        const layout = buildGraphLayout({
            points: [],
            faces: [],
            edgeCount: 0,
        })

        assert.equal(layout.points.length, 0)
        assert.equal(layout.faces.length, 0)
        assert.equal(layout.edges.length, 0)
        assert.equal(layout.height, 240)
        assert.equal(layout.maxDegree, 0)
    })

    it('assigns points and faces to separate columns', () => {
        const layout = buildGraphLayout({
            points: [
                { id: 'p1', faceIds: [] },
                { id: 'p2', faceIds: [] },
            ],
            faces: [
                { id: 'f1', pointIds: [] },
            ],
            edgeCount: 0,
        })

        assert.deepEqual(layout.pointPositions.get('p1'), {
            x: 170,
            y: 92,
        })

        assert.deepEqual(layout.pointPositions.get('p2'), {
            x: 170,
            y: 148,
        })

        assert.deepEqual(layout.facePositions.get('f1'), {
            x: 590,
            y: 120,
        })
    })

    it('creates one edge for each point-face conflict', () => {
        const layout = buildGraphLayout({
            points: [
                { id: 'p1', faceIds: ['f1', 'f2'] },
                { id: 'p2', faceIds: ['f2'] },
            ],
            faces: [
                { id: 'f1', pointIds: ['p1'] },
                { id: 'f2', pointIds: ['p1', 'p2'] },
            ],
            edgeCount: 3,
        })

        assert.equal(layout.edges.length, 3)

        assert.deepEqual(
            layout.edges.map(({ id }) => id),
            ['p1|f1', 'p1|f2', 'p2|f2'],
        )

        assert.equal(layout.maxDegree, 2)
    })

    it('preserves isolated points and faces', () => {
        const layout = buildGraphLayout({
            points: [
                { id: 'isolated-point', faceIds: [] },
            ],
            faces: [
                { id: 'isolated-face', pointIds: [] },
            ],
            edgeCount: 0,
        })

        assert.equal(layout.points.length, 1)
        assert.equal(layout.faces.length, 1)
        assert.equal(layout.edges.length, 0)
        assert.equal(layout.maxDegree, 0)
    })

    it('ignores references to faces absent from the snapshot', () => {
        const layout = buildGraphLayout({
            points: [
                { id: 'p1', faceIds: ['f1', 'missing-face'] },
            ],
            faces: [
                { id: 'f1', pointIds: ['p1'] },
            ],
            edgeCount: 1,
        })

        assert.equal(layout.edges.length, 1)
        assert.equal(layout.edges[0].id, 'p1|f1')
    })

    it('scales the layout height with the largest node partition', () => {
        const points = Array.from({ length: 6 }, (_, index) => ({
            id: `p${index}`,
            faceIds: [],
        }))

        const layout = buildGraphLayout({
            points,
            faces: [],
            edgeCount: 0,
        })

        assert.equal(layout.height, 6 * 56 + 48)
    })

    it('returns an empty layout for a null graph', () => {
        expect(buildGraphLayout(null)).toEqual(
            buildGraphLayout({})
        )
    })
})
