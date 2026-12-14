import { describe, it, expect } from 'vitest'
import { computeConvexHull3D } from './algorithm.js'
import { createSeededRandom, generateRandomPointCloud } from '../geometry/pointCloud.js'
import { graphForPhase } from './graphForPhase.js'

const seed = 42
const points = generateRandomPointCloud(30, { random: createSeededRandom(seed) })
const { snapshots } = computeConvexHull3D(points, {
    random: createSeededRandom(seed ^ 0x9E3779B9),
})

const index = snapshots.findIndex(
    (s, i) => i > 0 && s.inserted === true && !s.initializationPhase,
)
const current = snapshots[index]
const previous = snapshots[index - 1]
const stages = current.conflictGraphStages

describe('graphForPhase', () => {
    it('finds an exterior insertion with stages (n=30, seed 42)', () => {
        expect(index > 0).toBe(true)
        expect(stages !== undefined && stages !== null).toBe(true)
    })

    it('shows the previous graph before the faces are removed', () => {
        for (const id of ['select-point', 'detect-visible-faces']) {
            expect(graphForPhase(current, previous, { id }) === previous.conflictGraph).toBe(true)
        }
    })

    it('shows the intermediate stages', () => {
        for (const id of ['remove-visible-faces', 'identify-horizon']) {
            expect(graphForPhase(current, previous, { id }) === stages['conflicts-removed']).toBe(true)
        }
        expect(graphForPhase(current, previous, { id: 'create-new-faces' }) === stages['faces-added']).toBe(true)
    })

    it('shows the final graph at the end', () => {
        for (const id of ['update-structures', 'process-interior-point']) {
            expect(graphForPhase(current, previous, { id }) === current.conflictGraph).toBe(true)
        }
    })

    it('falls back to the current graph without phase or previous snapshot', () => {
        expect(graphForPhase(current, previous, null) === current.conflictGraph).toBe(true)
        expect(graphForPhase(current, null, { id: 'select-point' }) === current.conflictGraph).toBe(true)
    })
})