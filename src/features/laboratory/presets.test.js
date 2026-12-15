import { describe, it, expect } from 'vitest'
import { PRESETS, PRESET_IDS, findPreset } from './presets.js'
import { parsePresetParam } from './labParams.js'
import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { validateHull } from '../../algorithms/convex-hull/validateHull.js'
import { createSeededRandom } from '../../algorithms/geometry/pointCloud.js'

function tally(points) {
    const counts = new Map()
    for (let seed = 1; seed <= 300; seed++) {
        let key
        try {
            const { hull } = computeConvexHull3D(points, { random: createSeededRandom(seed) })
            const used = new Set(hull.faces.flatMap((f) => [
                f.edge.origin.id, f.edge.next.origin.id, f.edge.next.next.origin.id,
            ]))
            key = `${hull.faces.length}/${used.size}`
        } catch (error) {
            key = `error: ${error.message}`
        }
        counts.set(key, (counts.get(key) ?? 0) + 1)
    }
    return counts
}

describe('presets', () => {
    it('have unique ids and unique point ids', () => {
        expect(new Set(PRESET_IDS).size).toBe(PRESETS.length)
        for (const preset of PRESETS) {
            const ids = preset.points.map((p) => p.id)
            expect(new Set(ids).size).toBe(ids.length)
        }
    })

    it('stay inside the box of the random cloud, except the near-flat one tested as is', () => {
        for (const preset of PRESETS) {
            for (const { position } of preset.points) {
                for (const v of [position.x, position.y, position.z]) {
                    expect(v >= -1 && v <= 1).toBe(true)
                }
            }
        }
    })

    for (const preset of PRESETS.filter((p) => p.measured)) {
        it(`${preset.id}: the documented outcome is what 300 orders give`, () => {
            const counts = tally(preset.points)
            const expected = new Map(
                preset.measured.map((m) => [`${m.faces}/${m.vertices}`, m.runs]),
            )
            expect([...counts.entries()].sort()).toEqual([...expected.entries()].sort())
        })
    }

    for (const preset of PRESETS.filter((p) => p.kind === 'error')) {
        it(`${preset.id}: rejected in every order with the documented message`, () => {
            const counts = tally(preset.points)
            expect([...counts.entries()]).toEqual([[`error: ${preset.error}`, 300]])
        })
    }

    it('near-flat: 30 orders give an exactly valid hull', () => {
        const preset = findPreset('near-flat')
        const failures = []
        for (let seed = 1; seed <= 30; seed++) {
            const { hull } = computeConvexHull3D(preset.points, { random: createSeededRandom(seed) })
            const v = validateHull(hull, preset.points)
            if (!v.valid) failures.push(`seed ${seed}: ${v.errors[0]}`)
        }
        expect(failures.slice(0, 3)).toEqual([])
    })

    it('parsePresetParam accepts known ids only', () => {
        expect(parsePresetParam(new URLSearchParams('preset=cube'))).toBe('cube')
        expect(parsePresetParam(new URLSearchParams('preset=nope'))).toBe(null)
        expect(parsePresetParam(new URLSearchParams(''))).toBe(null)
    })
})