import { describe, it, expect } from 'vitest'
import {
    createPoint,
    createFace,
    createHull,
} from './model.js'

describe('createPoint', () => {
    it('creates a point with the supplied identifier and coordinates', () => {
        expect(createPoint(7, 1.5, -2, 3)).toEqual({
            id: 7,
            x: 1.5,
            y: -2,
            z: 3,
        })
    })

    it('preserves zero and negative coordinates', () => {
        expect(createPoint(0, 0, -4, 0)).toEqual({
            id: 0,
            x: 0,
            y: -4,
            z: 0,
        })
    })
})

describe('createFace', () => {
    it('creates a triangular face with the supplied vertices', () => {
        expect(createFace(3, [1, 2, 3])).toEqual({
            id: 3,
            vertexIds: [1, 2, 3],
            adjacentFaceIds: [],
            conflictPointIds: [],
        })
    })

    it('creates an independent copy of the vertex identifiers', () => {
        const vertexIds = [1, 2, 3]
        const face = createFace(1, vertexIds)

        vertexIds.push(4)

        expect(face.vertexIds).toEqual([1, 2, 3])
        expect(face.vertexIds).not.toBe(vertexIds)
    })

    it('creates independent adjacency and conflict collections', () => {
        const first = createFace(1, [1, 2, 3])
        const second = createFace(2, [4, 5, 6])

        first.adjacentFaceIds.push(2)
        first.conflictPointIds.push(10)

        expect(second.adjacentFaceIds).toEqual([])
        expect(second.conflictPointIds).toEqual([])
    })

    it('throws when fewer than three vertices are supplied', () => {
        expect(() => createFace(1, [1, 2])).toThrow(
            'A triangular face must have exactly three vertices',
        )
    })

    it('throws when more than three vertices are supplied', () => {
        expect(() => createFace(1, [1, 2, 3, 4])).toThrow(
            'A triangular face must have exactly three vertices',
        )
    })
})

describe('createHull', () => {
    it('creates a hull with empty point, face and edge collections', () => {
        expect(createHull()).toEqual({
            points: [],
            faces: [],
            edges: [],
        })
    })

    it('creates independent collections for each hull', () => {
        const first = createHull()
        const second = createHull()

        first.points.push(createPoint(1, 0, 0, 0))
        first.faces.push(createFace(1, [1, 2, 3]))
        first.edges.push({ id: 1 })

        expect(second).toEqual({
            points: [],
            faces: [],
            edges: [],
        })
    })
})