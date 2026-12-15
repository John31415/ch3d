import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { resultsMap } from './resultsMap.js'
import { references } from '../../content/references.js'
import { STATUS_LABELS } from '../../components/ui/statusLabels.js'

const ids = new Set(resultsMap.map((r) => r.id))

describe('resultsMap', () => {
    it('has unique ids', () => {
        assert.equal(ids.size, resultsMap.length)
    })

    it('uses only known statuses', () => {
        for (const r of resultsMap) {
            assert.ok(Object.hasOwn(STATUS_LABELS, r.status), `status: ${r.id}`)
        }
    })

    it('every dependency exists', () => {
        for (const r of resultsMap) {
            for (const d of r.dependsOn) assert.ok(ids.has(d), `${r.id} -> ${d}`)
        }
    })

    it('has no dependency cycles', () => {
        const state = new Map()
        const visit = (id) => {
            if (state.get(id) === 2) return
            assert.notEqual(state.get(id), 1, `cycle through ${id}`)
            state.set(id, 1)
            for (const d of resultsMap.find((r) => r.id === id).dependsOn) visit(d)
            state.set(id, 2)
        }
        for (const r of resultsMap) visit(r.id)
    })

    it('every cited key exists and a missing source is marked pending', () => {
        for (const r of resultsMap) {
            if (r.source) assert.ok(Object.hasOwn(references, r.source.id), `ref: ${r.id}`)
            else if (r.status === 'cited') assert.equal(r.pending, true, `pending: ${r.id}`)
        }
    })

    it('no claim is backed by a source that has not been read', () => {
        for (const r of resultsMap) {
            if (r.source) assert.equal(references[r.source.id].status, 'read', r.id)
        }
    })
})