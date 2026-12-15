import { describe, it, expect } from 'vitest'
import { clearHighlights } from './hullPhaseSnapshot.js'

const snapshot = {
    step: 5,
    faces: [{ id: 'f0', vertexIds: ['a', 'b', 'c'] }],
    edges: [{ vertexIds: ['a', 'b'] }],
    vertices: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
    visibleFaceIds: ['f9'],
    visibleFaces: [{ id: 'f9' }],
    horizon: [{ from: 'a', to: 'b' }],
    createdFaceIds: ['f0'],
    insertedPoint: { id: 'c' },
}

describe('clearHighlights', () => {
    it('empties every highlight field', () => {
        const result = clearHighlights(snapshot)
        expect(result.visibleFaceIds.length).toBe(0)
        expect(result.visibleFaces.length).toBe(0)
        expect(result.horizon.length).toBe(0)
        expect(result.createdFaceIds.length).toBe(0)
        expect(result.insertedPoint === null).toBe(true)
    })

    it('keeps the geometry untouched', () => {
        const result = clearHighlights(snapshot)
        expect(result.faces === snapshot.faces).toBe(true)
        expect(result.edges === snapshot.edges).toBe(true)
        expect(result.vertices === snapshot.vertices).toBe(true)
        expect(result.step).toBe(5)
    })

    it('does not mutate its input', () => {
        clearHighlights(snapshot)
        expect(snapshot.horizon.length).toBe(1)
        expect(snapshot.createdFaceIds.length).toBe(1)
        expect(snapshot.insertedPoint.id).toBe('c')
    })

    it('passes a missing snapshot through', () => {
        expect(clearHighlights(null) === null).toBe(true)
    })
})