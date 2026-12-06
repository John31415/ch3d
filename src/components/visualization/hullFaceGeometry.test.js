import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import * as THREE from 'three'
import { buildHullFaceGeometry } from './hullFaceGeometry.js'

afterEach(() => {
    vi.restoreAllMocks()
})

function createVertexMap() {
    return new Map([
        ['v1', { id: 'v1', position: { x: 0, y: 0, z: 0 } }],
        ['v2', { id: 'v2', position: { x: 1, y: 0, z: 0 } }],
        ['v3', { id: 'v3', position: { x: 0, y: 1, z: 0 } }],
    ])
}

function createFace(vertexIds = ['v1', 'v2', 'v3']) {
    return {
        id: 'f1',
        vertexIds,
    }
}

describe('buildHullFaceGeometry', () => {
    it('returns a THREE.BufferGeometry for a valid face', () => {
        const geometry = buildHullFaceGeometry(
            createFace(),
            createVertexMap(),
        )

        assert.ok(geometry instanceof THREE.BufferGeometry)
    })

    it('creates a position attribute with three vertices', () => {
        const geometry = buildHullFaceGeometry(
            createFace(),
            createVertexMap(),
        )

        const position = geometry.getAttribute('position')

        assert.ok(position instanceof THREE.Float32BufferAttribute)
        assert.equal(position.count, 3)
        assert.equal(position.itemSize, 3)

        geometry.dispose()
    })

    it('preserves the order and coordinates of the face vertices', () => {
        const geometry = buildHullFaceGeometry(
            createFace(['v3', 'v1', 'v2']),
            createVertexMap(),
        )

        const positions = geometry.getAttribute('position').array

        assert.deepEqual(
            Array.from(positions),
            [
                0, 1, 0,
                0, 0, 0,
                1, 0, 0,
            ],
        )

        geometry.dispose()
    })

    it('computes vertex normals', () => {
        const geometry = buildHullFaceGeometry(
            createFace(),
            createVertexMap(),
        )

        const normal = geometry.getAttribute('normal')

        assert.ok(normal)
        assert.equal(normal.count, 3)

        for (let i = 0; i < normal.count; i++) {
            assert.ok(Math.abs(normal.getX(i)) < 1e-6)
            assert.ok(Math.abs(normal.getY(i)) < 1e-6)
            assert.ok(Math.abs(normal.getZ(i) - 1) < 1e-6)
        }

        geometry.dispose()
    })

    it('returns null when a vertex is missing', () => {
        const vertexMap = createVertexMap()
        vertexMap.delete('v2')

        const warn = vi.spyOn(console, 'warn').mockImplementation(() => { })

        const geometry = buildHullFaceGeometry(
            createFace(),
            vertexMap,
        )

        assert.equal(geometry, null)
        assert.equal(warn.mock.calls.length, 1)
        assert.equal(warn.mock.calls[0][0], 'HullFace: missing vertex in snapshot')
        assert.deepEqual(warn.mock.calls[0][1], {
            faceId: 'f1',
            vertexIds: ['v1', 'v2', 'v3'],
            availableVertexIds: ['v1', 'v3'],
        })
    })

    it('returns null when all vertices are missing', () => {
        const warn = vi.spyOn(console, 'warn').mockImplementation(() => { })

        const geometry = buildHullFaceGeometry(
            createFace(),
            new Map(),
        )

        assert.equal(geometry, null)
        assert.equal(warn.mock.calls.length, 1)
    })

    it('does not mutate the vertex map', () => {
        const vertexMap = createVertexMap()
        const originalEntries = [...vertexMap.entries()]

        const geometry = buildHullFaceGeometry(
            createFace(),
            vertexMap,
        )

        assert.deepEqual([...vertexMap.entries()], originalEntries)

        geometry.dispose()
    })
})