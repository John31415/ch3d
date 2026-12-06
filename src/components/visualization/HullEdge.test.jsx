import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import * as THREE from 'three'
import { HullEdge } from './HullEdge.jsx'

const vertexMap = new Map([
    ['v1', { id: 'v1', position: { x: 0, y: 0, z: 0 } }],
    ['v2', { id: 'v2', position: { x: 0, y: 3, z: 4 } }],
])

const edge = {
    id: 'e1',
    vertexIds: ['v1', 'v2'],
}

const colors = {
    selected: '#EEB960',
    horizon: '#C84B37',
    inactive: '#A6A17D',
}

let renderer

afterEach(async () => {
    if (renderer) {
        await renderer.unmount()
        renderer = null
    }
    vi.restoreAllMocks()
})

async function renderHullEdge(props = {}) {
    renderer = await ReactThreeTestRenderer.create(
        <HullEdge
            edge={edge}
            vertexMap={vertexMap}
            horizon={false}
            colors={colors}
            selected={false}
            {...props}
        />,
    )

    return renderer
}

describe('HullEdge', () => {
    it('renders a group containing the visible line and hit area', async () => {
        const result = await renderHullEdge()

        assert.equal(result.scene.findAllByType('Group').length, 1)
        assert.equal(result.scene.findAllByType('Line2').length, 1)
        assert.equal(result.scene.findAllByType('Mesh').length, 1)
    })

    it('returns null when the first vertex is missing', async () => {
        const incompleteMap = new Map(vertexMap)
        incompleteMap.delete('v1')

        const result = await renderHullEdge({ vertexMap: incompleteMap })

        assert.equal(result.scene.children.length, 0)
    })

    it('returns null when the second vertex is missing', async () => {
        const incompleteMap = new Map(vertexMap)
        incompleteMap.delete('v2')

        const result = await renderHullEdge({ vertexMap: incompleteMap })

        assert.equal(result.scene.children.length, 0)
    })

    it('positions the hit area at the segment midpoint', async () => {
        const result = await renderHullEdge()
        const mesh = result.scene.findByType('Mesh')

        assert.deepEqual(mesh.instance.position.toArray(), [0, 1.5, 2])
    })

    it('uses the segment length as the cylinder height', async () => {
        const result = await renderHullEdge()
        const geometry = result.scene.findByType('CylinderGeometry').instance

        assert.ok(geometry instanceof THREE.CylinderGeometry)
        assert.equal(geometry.parameters.radiusTop, 0.025)
        assert.equal(geometry.parameters.radiusBottom, 0.025)
        assert.equal(geometry.parameters.height, 5)
        assert.equal(geometry.parameters.radialSegments, 8)
    })

    it('orients the cylinder along the edge direction', async () => {
        const result = await renderHullEdge()
        const mesh = result.scene.findByType('Mesh')
        const expectedDirection = new THREE.Vector3(0, 0.6, 0.8)
        const actualDirection = new THREE.Vector3(0, 1, 0)
            .applyQuaternion(mesh.instance.quaternion)

        assert.ok(actualDirection.distanceTo(expectedDirection) < 1e-10)
    })

    it('uses inactive color and default width for a normal edge', async () => {
        const result = await renderHullEdge()
        const line = result.scene.findByType('Line2').instance

        assert.equal(line.material.color.getHexString(), 'a6a17d')
        assert.equal(line.material.linewidth, 1.5)
    })

    it('uses horizon color and width for a horizon edge', async () => {
        const result = await renderHullEdge({ horizon: true })
        const line = result.scene.findByType('Line2').instance

        assert.equal(line.material.color.getHexString(), 'c84b37')
        assert.equal(line.material.linewidth, 3)
    })

    it('prioritizes selected color and width over horizon styling', async () => {
        const result = await renderHullEdge({
            horizon: true,
            selected: true,
        })
        const line = result.scene.findByType('Line2').instance

        assert.equal(line.material.color.getHexString(), 'eeb960')
        assert.equal(line.material.linewidth, 5)
    })

    it('creates an invisible hit area without depth writing', async () => {
        const result = await renderHullEdge()
        const material = result.scene.findByType('MeshBasicMaterial').instance

        assert.equal(material.transparent, true)
        assert.equal(material.opacity, 0)
        assert.equal(material.depthWrite, false)
    })

    it('selects the edge when the visible line is clicked', async () => {
        const onSelect = vi.fn()
        const result = await renderHullEdge({ onSelect })
        const line = result.scene.findByType('Line2')
        const stopPropagation = vi.fn()

        await result.fireEvent(line, 'click', { stopPropagation })

        assert.equal(stopPropagation.mock.calls.length, 1)
        assert.deepEqual(onSelect.mock.calls[0][0], {
            type: 'edge',
            id: 'e1',
        })
    })

    it('selects the edge when the invisible hit area is clicked', async () => {
        const onSelect = vi.fn()
        const result = await renderHullEdge({ onSelect })
        const mesh = result.scene.findByType('Mesh')
        const stopPropagation = vi.fn()

        await result.fireEvent(mesh, 'click', { stopPropagation })

        assert.equal(stopPropagation.mock.calls.length, 1)
        assert.deepEqual(onSelect.mock.calls[0][0], {
            type: 'edge',
            id: 'e1',
        })
    })

    it('does not fail when onSelect is not provided', async () => {
        const result = await renderHullEdge()
        const line = result.scene.findByType('Line2')

        await assert.doesNotReject(result.fireEvent(line, 'click'))
    })
})
