
import assert from 'node:assert/strict'
import { describe, it } from 'vitest'
import { buildPhaseSnapshot } from './hullPhaseSnapshot.js'

const createPreviousSnapshot = () => ({
    vertices: [
        { id: 'v1', position: { x: 0, y: 0, z: 0 } },
        { id: 'v2', position: { x: 1, y: 0, z: 0 } },
        { id: 'v3', position: { x: 0, y: 1, z: 0 } },
        { id: 'v4', position: { x: 0, y: 0, z: 1 } },
    ],
    faces: [
        { id: 'f1', vertexIds: ['v1', 'v2', 'v3'] },
        { id: 'f2', vertexIds: ['v1', 'v2', 'v4'] },
    ],
    edges: [
        { id: 'e12', vertexIds: ['v1', 'v2'] },
        { id: 'e23', vertexIds: ['v2', 'v3'] },
        { id: 'e31', vertexIds: ['v3', 'v1'] },
        { id: 'e24', vertexIds: ['v2', 'v4'] },
        { id: 'e41', vertexIds: ['v4', 'v1'] },
        { id: 'e34', vertexIds: ['v3', 'v4'] },
    ],
})

const createSnapshot = () => ({
    vertices: [
        { id: 'v1', position: { x: 0, y: 0, z: 0 } },
        { id: 'v5', position: { x: 1, y: 1, z: 1 } },
    ],
    faces: [
        { id: 'f2', vertexIds: ['v1', 'v2', 'v4'] },
        { id: 'f3', vertexIds: ['v1', 'v2', 'v5'] },
        { id: 'f4', vertexIds: ['v2', 'v4', 'v5'] },
    ],
    edges: [],
    visibleFaceIds: ['f1'],
    visibleFaces: [
        { id: 'f1', vertexIds: ['v1', 'v2', 'v3'] },
    ],
    createdFaceIds: ['f3', 'f4'],
    horizon: [
        { from: 'v2', to: 'v3' },
    ],
    insertedPoint: { id: 'p5', position: { x: 1, y: 1, z: 1 } },
    remainingPoints: [
        { id: 'p6', position: { x: 2, y: 2, z: 2 } },
    ],
})

describe('buildPhaseSnapshot', () => {
    it('returns the original snapshot when snapshot is missing', () => {
        const previous = createPreviousSnapshot()
        const phase = { id: 'select-point' }

        assert.equal(buildPhaseSnapshot(null, previous, phase), null)
    })

    it('returns the original snapshot when previousSnapshot is missing', () => {
        const snapshot = createSnapshot()

        assert.equal(
            buildPhaseSnapshot(snapshot, null, { id: 'select-point' }),
            snapshot,
        )
    })

    it('returns the original snapshot when phase is missing', () => {
        const snapshot = createSnapshot()

        assert.equal(
            buildPhaseSnapshot(snapshot, createPreviousSnapshot(), null),
            snapshot,
        )
    })

    it('returns the base snapshot during select-point', () => {
        const previous = createPreviousSnapshot()
        const snapshot = createSnapshot()

        const result = buildPhaseSnapshot(
            snapshot,
            previous,
            { id: 'select-point' },
        )

        assert.equal(result.vertices, previous.vertices)
        assert.equal(result.faces, previous.faces)
        assert.equal(result.edges, previous.edges)
        assert.equal(result.insertedPoint, snapshot.insertedPoint)
        assert.deepEqual(result.remainingPoints, snapshot.remainingPoints)
        assert.deepEqual(result.visibleFaces, [])
        assert.deepEqual(result.visibleFaceIds, [])
        assert.deepEqual(result.horizon, [])
    })

    it('shows visible faces during detect-visible-faces', () => {
        const previous = createPreviousSnapshot()
        const snapshot = createSnapshot()

        const result = buildPhaseSnapshot(
            snapshot,
            previous,
            { id: 'detect-visible-faces' },
        )

        assert.deepEqual(result.visibleFaceIds, ['f1'])
        assert.deepEqual(result.visibleFaces, snapshot.visibleFaces)
        assert.equal(result.faces, previous.faces)
    })

    it('removes visible faces and their non-retained edges', () => {
        const previous = createPreviousSnapshot()

        const result = buildPhaseSnapshot(
            createSnapshot(),
            previous,
            { id: 'remove-visible-faces' },
        )

        assert.deepEqual(result.faces.map((face) => face.id), ['f2'])
        assert.deepEqual(
            result.edges.map((edge) => edge.id),
            ['e12', 'e24', 'e41'],
        )
    })

    it('preserves the horizon during identify-horizon', () => {
        const snapshot = createSnapshot()

        const result = buildPhaseSnapshot(
            snapshot,
            createPreviousSnapshot(),
            { id: 'identify-horizon' },
        )

        assert.deepEqual(result.faces.map((face) => face.id), ['f2'])
        assert.deepEqual(
            result.edges.map((edge) => edge.id),
            ['e12', 'e24', 'e41'],
        )
        assert.deepEqual(result.horizon, snapshot.horizon)
    })

    it('creates new faces and merges vertices without duplicate IDs', () => {
        const previous = createPreviousSnapshot()
        const snapshot = createSnapshot()

        const result = buildPhaseSnapshot(
            snapshot,
            previous,
            { id: 'create-new-faces' },
        )

        assert.deepEqual(
            result.vertices.map((vertex) => vertex.id),
            ['v1', 'v2', 'v3', 'v4', 'v5'],
        )

        assert.equal(result.vertices[0], snapshot.vertices[0])
        assert.deepEqual(
            result.faces.map((face) => face.id),
            ['f2', 'f3', 'f4'],
        )
        assert.deepEqual(result.visibleFaces, [])
        assert.deepEqual(result.visibleFaceIds, [])
        assert.deepEqual(result.horizon, snapshot.horizon)
    })

    it('returns the original snapshot during update-structures', () => {
        const snapshot = createSnapshot()

        assert.equal(
            buildPhaseSnapshot(
                snapshot,
                createPreviousSnapshot(),
                { id: 'update-structures' },
            ),
            snapshot,
        )
    })

    it('returns the original snapshot during process-interior-point', () => {
        const snapshot = createSnapshot()

        assert.equal(
            buildPhaseSnapshot(
                snapshot,
                createPreviousSnapshot(),
                { id: 'process-interior-point' },
            ),
            snapshot,
        )
    })

    it('returns the base snapshot during check-visibility', () => {
        const previous = createPreviousSnapshot()
        const snapshot = createSnapshot()

        const result = buildPhaseSnapshot(
            snapshot,
            previous,
            { id: 'check-visibility' },
        )

        assert.equal(result.vertices, previous.vertices)
        assert.equal(result.faces, previous.faces)
        assert.equal(result.edges, previous.edges)
        assert.deepEqual(result.visibleFaces, [])
        assert.deepEqual(result.visibleFaceIds, [])
        assert.deepEqual(result.horizon, [])
    })

    it('returns the original snapshot for an unknown phase', () => {
        const snapshot = createSnapshot()

        assert.equal(
            buildPhaseSnapshot(
                snapshot,
                createPreviousSnapshot(),
                { id: 'unknown-phase' },
            ),
            snapshot,
        )
    })

    it('uses empty defaults when optional snapshot collections are missing', () => {
        const snapshot = {
            vertices: [],
            faces: [],
            edges: [],
            insertedPoint: null,
        }

        const result = buildPhaseSnapshot(
            snapshot,
            createPreviousSnapshot(),
            { id: 'detect-visible-faces' },
        )

        assert.deepEqual(result.remainingPoints, [])
        assert.deepEqual(result.visibleFaceIds, [])
        assert.deepEqual(result.visibleFaces, [])
    })

    it('uses an empty horizon when it is missing during identify-horizon', () => {
        const snapshot = createSnapshot()
        delete snapshot.horizon

        const result = buildPhaseSnapshot(
            snapshot,
            createPreviousSnapshot(),
            { id: 'identify-horizon' },
        )

        assert.deepEqual(result.horizon, [])
    })

    it('uses an empty createdFaceIds collection when it is missing', () => {
        const snapshot = createSnapshot()
        delete snapshot.createdFaceIds

        const result = buildPhaseSnapshot(
            snapshot,
            createPreviousSnapshot(),
            { id: 'create-new-faces' },
        )

        assert.deepEqual(result.faces.map((face) => face.id), ['f2'])
    })

    it('uses an empty horizon when it is missing during create-new-faces', () => {
        const snapshot = createSnapshot()
        delete snapshot.horizon

        const result = buildPhaseSnapshot(
            snapshot,
            createPreviousSnapshot(),
            { id: 'create-new-faces' },
        )

        assert.deepEqual(result.horizon, [])
    })
})
