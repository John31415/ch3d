import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { references, formatCitation } from './references.js'

describe('references', () => {
    it('every entry has the required fields', () => {
        for (const [key, r] of Object.entries(references)) {
            assert.ok(r.short && r.title && r.authors && r.kind, `incomplete: ${key}`)
            assert.ok(['read', 'listed'].includes(r.status), `bad status: ${key}`)
        }
    })

    it('formats a citation with and without locator', () => {
        assert.equal(formatCitation('deBerg2008', 'ch. 11'), 'de Berg et al., ch. 11')
        assert.equal(formatCitation('sacks'), 'Sacks')
    })

    it('throws on an unknown key', () => {
        assert.throws(() => formatCitation('nope'))
    })
})