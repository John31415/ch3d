import { describe, it, expect, vi } from 'vitest'
import { findHorizonEdges } from './horizon.js'

// Constructs a triangular face with three half-edges.
function createTriangle(name) {
    const face = { name }

    const edges = [
        { name: `${name}-ab`, face },
        { name: `${name}-bc`, face },
        { name: `${name}-ca`, face },
    ]

    edges[0].next = edges[1]
    edges[1].next = edges[2]
    edges[2].next = edges[0]

    face.edge = edges[0]

    return { face, edges }
}

// Connects two half-edges as twins.
function pairEdges(a, b) {
    a.twin = b
    b.twin = a
}

describe('findHorizonEdges', () => {
    it('returns an empty array when there are no visible faces', () => {
        const stats = { increment: vi.fn() }

        expect(findHorizonEdges([], stats)).toEqual([])
        expect(stats.increment).not.toHaveBeenCalled()
    })

    it('finds the three boundary edges of a single visible triangle', () => {
        const { face, edges } = createTriangle('visible')
        const outside = { name: 'outside' }

        for (const edge of edges) {
            pairEdges(edge, { face: outside })
        }

        expect(findHorizonEdges([face])).toEqual(edges)
    })

    it('orders the horizon around two adjacent visible triangles', () => {
        const first = createTriangle('first')
        const second = createTriangle('second')
        const outside = { name: 'outside' }

        // The triangles share the edge first-bc / second-ab.
        pairEdges(first.edges[1], second.edges[0])

        // Remaining edges border non-visible faces.
        pairEdges(first.edges[0], { face: outside })
        pairEdges(first.edges[2], { face: outside })
        pairEdges(second.edges[1], { face: outside })
        pairEdges(second.edges[2], { face: outside })

        const horizon = findHorizonEdges([first.face, second.face])

        expect(horizon).toHaveLength(4)
        expect(horizon).toEqual([
            first.edges[0],
            second.edges[1],
            second.edges[2],
            first.edges[2],
        ])
    })

    it('does not include edges shared by two visible faces', () => {
        const first = createTriangle('first')
        const second = createTriangle('second')
        const outside = { name: 'outside' }

        pairEdges(first.edges[1], second.edges[0])

        pairEdges(first.edges[0], { face: outside })
        pairEdges(first.edges[2], { face: outside })
        pairEdges(second.edges[1], { face: outside })
        pairEdges(second.edges[2], { face: outside })

        const horizon = findHorizonEdges([first.face, second.face])

        expect(horizon).not.toContain(first.edges[1])
        expect(horizon).not.toContain(second.edges[0])
    })

    it('throws when a visible face contains an unpaired half-edge', () => {
        const { face, edges } = createTriangle('visible')
        const outside = { name: 'outside' }

        pairEdges(edges[0], { face: outside })
        pairEdges(edges[1], { face: outside })
        // edges[2] intentionally has no twin.

        expect(() => findHorizonEdges([face])).toThrow(
            'Hull contains an unpaired half-edge',
        )
    })

    it('throws when the visible region has no horizon', () => {
        const { face, edges } = createTriangle('visible')

        // All neighboring faces belong to the visible region.
        for (const edge of edges) {
            pairEdges(edge, { face })
        }

        expect(() => findHorizonEdges([face])).toThrow(
            'Visible region has no horizon',
        )
    })

    it('throws when the horizon contains multiple boundary cycles', () => {
        const first = createTriangle('first')
        const second = createTriangle('second')
        const outside = { name: 'outside' }

        // Each triangle has its own independent boundary cycle.
        for (const edge of [...first.edges, ...second.edges]) {
            pairEdges(edge, { face: outside })
        }

        expect(() =>
            findHorizonEdges([first.face, second.face]),
        ).toThrow('Horizon consists of multiple boundary cycles')
    })

    it('increments horizon statistics with the number of extracted edges', () => {
        const { face, edges } = createTriangle('visible')
        const outside = { name: 'outside' }
        const stats = { increment: vi.fn() }

        for (const edge of edges) {
            pairEdges(edge, { face: outside })
        }

        const horizon = findHorizonEdges([face], stats)

        expect(horizon).toHaveLength(3)
        expect(stats.increment).toHaveBeenCalledExactlyOnceWith(
            'horizonEdges',
            3,
        )
    })

    it('does not increment statistics when extraction fails', () => {
        const { face, edges } = createTriangle('visible')
        const stats = { increment: vi.fn() }

        // No twin on the final edge.
        pairEdges(edges[0], { face: { name: 'outside' } })
        pairEdges(edges[1], { face: { name: 'outside' } })

        expect(() => findHorizonEdges([face], stats)).toThrow(
            'Hull contains an unpaired half-edge',
        )
        expect(stats.increment).not.toHaveBeenCalled()
    })
})