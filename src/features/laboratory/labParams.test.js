import { describe, it, expect } from 'vitest'
import { labPath, parseLabParams } from './labParams.js'

const parse = (query) => parseLabParams(new URLSearchParams(query))

describe('parseLabParams', () => {
    it('uses the defaults when there are no parameters', () => {
        const p = parse('')
        expect(p.n).toBe(30)
        expect(p.seed).toBe(42)
    })

    it('reads valid values', () => {
        const p = parse('n=57&seed=7')
        expect(p.n).toBe(57)
        expect(p.seed).toBe(7)
    })

    it('clamps n to 4..100', () => {
        expect(parse('n=2').n).toBe(4)
        expect(parse('n=0').n).toBe(4)
        expect(parse('n=-5').n).toBe(4)
        expect(parse('n=5000').n).toBe(100)
    })

    it('ignores malformed values', () => {
        expect(parse('n=abc&seed=1.5').n).toBe(30)
        expect(parse('n=abc&seed=1.5').seed).toBe(42)
        expect(parse('n=&seed=').seed).toBe(42)
        expect(parse('seed=99999999999999999999').seed).toBe(42)
    })

    it('builds the route path', () => {
        expect(labPath(30, 42)).toBe('/laboratory?n=30&seed=42')
    })
})