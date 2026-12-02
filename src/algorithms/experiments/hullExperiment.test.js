
import { describe, expect, it } from 'vitest'
import { runHullExperiment } from './hullExperiment.js'

const OPERATION_COUNTERS = [
    'orientationTests',
    'visibilityTests',
    'visibleFaces',
    'horizonEdges',
    'createdFaces',
    'removedFaces',
    'conflictChecks',
    'conflictsAdded',
    'conflictsRemoved',
]

describe('runHullExperiment', () => {
    it('returns the expected experiment metrics', () => {
        const result = runHullExperiment({
            pointCount: 30,
            seed: 42,
        })

        expect(result.pointCount).toBe(30)
        expect(result.seed).toBe(42)

        expect(result.hullVertices).toBeGreaterThanOrEqual(4)
        expect(result.hullEdges).toBeGreaterThan(0)
        expect(result.hullFaces).toBeGreaterThan(0)

        expect(result.processedPoints).toBe(26)
        expect(result.externalInsertions + result.interiorPoints).toBe(26)

        expect(result.elapsedMs).toBeGreaterThanOrEqual(0)
        expect(result.finalConflictCount).toBeGreaterThanOrEqual(0)

        // Every operation counter must be present and non-negative.
        for (const counter of OPERATION_COUNTERS) {
            expect(result[counter]).toEqual(expect.any(Number))
            expect(result[counter]).toBeGreaterThanOrEqual(0)
        }

        // Every horizon edge produces exactly one new triangular face.
        expect(result.createdFaces).toBe(result.horizonEdges)

        // Every visible face is removed from the previous hull.
        expect(result.removedFaces).toBe(result.visibleFaces)

        // Every visibility test performs an orientation test.
        expect(result.orientationTests).toBeGreaterThanOrEqual(
            result.visibilityTests,
        )

        // Added conflicts = removed conflicts + active conflicts.
        expect(result.conflictsAdded).toBe(
            result.conflictsRemoved + result.finalConflictCount,
        )

        expect(result.conflictChecks).toBeGreaterThanOrEqual(
            result.conflictsAdded,
        )
    })

    it('produces reproducible geometric results and operation counts for the same seed', () => {
        const first = runHullExperiment({
            pointCount: 50,
            seed: 123,
        })

        const second = runHullExperiment({
            pointCount: 50,
            seed: 123,
        })

        const reproducibleMetrics = [
            'hullVertices',
            'hullEdges',
            'hullFaces',
            'processedPoints',
            'externalInsertions',
            'interiorPoints',
            'totalVisibleFaces',
            'totalHorizonEdges',
            'maxActiveFaces',
            'finalConflictCount',
            ...OPERATION_COUNTERS,
        ]

        for (const metric of reproducibleMetrics) {
            expect(second[metric]).toBe(first[metric])
        }
    })

    it('rejects invalid seeds', () => {
        expect(() => runHullExperiment({
            pointCount: 30,
            seed: -1,
        })).toThrow()
    })
})
