import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { computeConvexHull3D } from './algorithm.js'
import {
    createSeededRandom,
    generateRandomPointCloud,
} from '../geometry/pointCloud.js'
import {
    EXTERIOR_PHASES,
    INTERIOR_PHASES,
} from '../../hooks/useHullPlayback.js'
import {
    FINAL_LINES,
    INITIAL_STATE_LINES,
    LINE_COUNT,
    LINE_DEVIATIONS,
    NEVER_HIGHLIGHTED_LINES,
    PHASE_LINES,
    firstPhaseForLine,
    linesForPhase,
} from './pseudocodeMap.js'

function initializationPhaseIds(n, seed) {
    const points = generateRandomPointCloud(n, {
        random: createSeededRandom(seed),
    })
    const result = computeConvexHull3D(points, {
        random: createSeededRandom(seed ^ 0x9E3779B9),
    })
    return result.snapshots
        .map((snapshot) => snapshot.initializationPhase?.id)
        .filter((id) => typeof id === 'string')
}

function allMappedLines() {
    const lines = new Set([...INITIAL_STATE_LINES, ...FINAL_LINES])
    for (const entry of Object.values(PHASE_LINES)) {
        for (const line of entry.lines) lines.add(line)
        for (const line of entry.early ?? []) lines.add(line)
    }
    return [...lines].sort((a, b) => a - b)
}

describe('pseudocodeMap', () => {
    it('maps every initialization phase emitted by the algorithm', () => {
        const ids = new Set()
        for (const [n, seed] of [[12, 1], [30, 42], [30, 7], [60, 123]]) {
            for (const id of initializationPhaseIds(n, seed)) ids.add(id)
        }
        assert.ok(ids.size >= 6, 'expected the six initialization phases')
        for (const id of ids) {
            assert.ok(linesForPhase(id) !== null, `unmapped phase: ${id}`)
        }
    })

    it('maps every playback phase of the hook', () => {
        for (const phase of [...EXTERIOR_PHASES, ...INTERIOR_PHASES]) {
            assert.ok(
                linesForPhase(phase.id) !== null,
                `unmapped phase: ${phase.id}`,
            )
        }
    })

    it('uses only lines 1..21 and covers every executable line', () => {
        const mapped = allMappedLines()
        for (const line of mapped) {
            assert.ok(Number.isInteger(line) && line >= 1 && line <= LINE_COUNT)
        }
        const expected = []
        for (let line = 1; line <= LINE_COUNT; line++) {
            if (NEVER_HIGHLIGHTED_LINES.includes(line) === false) {
                expected.push(line)
            }
        }
        assert.deepEqual(mapped, expected)
    })

    it('returns null for unknown phases', () => {
        assert.ok(linesForPhase('no-such-phase') === null)
        assert.ok(linesForPhase('constructor') === null)
    })

    it('finds the first phase of a line', () => {
        assert.equal(firstPhaseForLine(1), 'select-first-point')
        assert.equal(firstPhaseForLine(7), 'detect-visible-faces')
        assert.equal(firstPhaseForLine(8), 'remove-visible-faces')
        assert.equal(firstPhaseForLine(20), 'remove-visible-faces')
        assert.equal(firstPhaseForLine(15), 'create-new-faces')
        assert.equal(firstPhaseForLine(17), 'update-structures')
        for (const line of [3, 6, 12, 13, 14, 21]) {
            assert.ok(firstPhaseForLine(line) === null, `line ${line}`)
        }
    })

    it('declares valid deviations', () => {
        for (const [line, kind] of Object.entries(LINE_DEVIATIONS)) {
            const n = Number(line)
            assert.ok(n >= 1 && n <= LINE_COUNT)
            assert.ok(kind === 'differs' || kind === 'not-executed')
        }
        assert.equal(LINE_DEVIATIONS[12], 'not-executed')
        assert.equal(LINE_DEVIATIONS[13], 'not-executed')
        assert.ok(NEVER_HIGHLIGHTED_LINES.includes(12))
        assert.ok(NEVER_HIGHLIGHTED_LINES.includes(13))
    })
})
