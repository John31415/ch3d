
import { describe, it, expect } from 'vitest'
import { runHullBatch } from './batchExperiment.js'
import { createExperimentCsv } from './exportExperiments.js'

describe('createExperimentCsv', () => {
    it('exports experiment metadata and all individual runs', () => {
        const batch = runHullBatch({
            pointCounts: [20, 30],
            repetitions: 2,
            baseSeed: 42,
        })

        const csv = createExperimentCsv(batch)
        const lines = csv.split('\n')

        expect(csv).toContain('baseSeed,42')
        expect(csv).toContain('repetitions,2')
        expect(csv).toContain('pointCount,repetition,seed,elapsedMs')

        expect(lines.filter(line => line.startsWith('20,')).length)
            .toBe(2)

        expect(lines.filter(line => line.startsWith('30,')).length)
            .toBe(2)
    })

    it('exports all experiment metrics', () => {
        const batch = runHullBatch({
            pointCounts: [20],
            repetitions: 1,
        })

        const csv = createExperimentCsv(batch)

        expect(csv).toContain('hullVertices')
        expect(csv).toContain('hullEdges')
        expect(csv).toContain('hullFaces')
        expect(csv).toContain('externalInsertions')
        expect(csv).toContain('interiorPoints')
        expect(csv).toContain('totalVisibleFaces')
        expect(csv).toContain('totalHorizonEdges')
        expect(csv).toContain('maxActiveFaces')
        expect(csv).toContain('finalConflictCount')
    })

    it('rejects invalid batches', () => {
        expect(() => createExperimentCsv(null)).toThrow(TypeError)
        expect(() => createExperimentCsv({ results: null })).toThrow(TypeError)
    })
})
