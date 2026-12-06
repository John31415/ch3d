import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import * as THREE from 'three'
import { PendingPoint } from './PendingPoint.jsx'

const point = {
    id: 'p1',
    position: { x: 1.5, y: -2, z: 3.25 },
}

const colors = {
    pending: '#8BAFC4',
    selected: '#EEB960',
}

let renderer

afterEach(async () => {
    if (renderer) {
        await renderer.unmount()
        renderer = null
    }
    vi.restoreAllMocks()
})

async function renderPendingPoint(props = {}) {
    renderer = await ReactThreeTestRenderer.create(
        <PendingPoint
            point={point}
            colors={colors}
            selected={false}
            {...props}
        />,
    )

    return renderer
}

describe('PendingPoint', () => {
    it('renders a mesh at the point coordinates', async () => {
        const result = await renderPendingPoint()
        const mesh = result.scene.findByType('Mesh')

        assert.ok(mesh.instance.isMesh)
        assert.deepEqual(mesh.instance.position.toArray(), [1.5, -2, 3.25])
    })

    it('uses the default sphere radius when not selected', async () => {
        const result = await renderPendingPoint()
        const geometry = result.scene.findByType('SphereGeometry').instance

        assert.ok(geometry instanceof THREE.SphereGeometry)
        assert.equal(geometry.parameters.radius, 0.035)
        assert.equal(geometry.parameters.widthSegments, 16)
        assert.equal(geometry.parameters.heightSegments, 16)
    })

    it('increases the sphere radius when selected', async () => {
        const result = await renderPendingPoint({ selected: true })
        const geometry = result.scene.findByType('SphereGeometry').instance

        assert.equal(geometry.parameters.radius, 0.055)
    })

    it('uses pending color and emissive intensity when not selected', async () => {
        const result = await renderPendingPoint()
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), '8bafc4')
        assert.equal(material.emissive.getHexString(), '8bafc4')
        assert.equal(material.emissiveIntensity, 0.1)
    })

    it('uses selected color and emissive intensity when selected', async () => {
        const result = await renderPendingPoint({ selected: true })
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), 'eeb960')
        assert.equal(material.emissive.getHexString(), 'eeb960')
        assert.equal(material.emissiveIntensity, 0.4)
    })

    it('calls onSelect with the selected point identifier', async () => {
        const onSelect = vi.fn()
        const result = await renderPendingPoint({ onSelect })
        const mesh = result.scene.findByType('Mesh')

        await result.fireEvent(mesh, 'click')

        assert.equal(onSelect.mock.calls.length, 1)
        assert.deepEqual(onSelect.mock.calls[0][0], {
            type: 'point',
            id: 'p1',
        })
    })

    it('stops click event propagation', async () => {
        const result = await renderPendingPoint()
        const mesh = result.scene.findByType('Mesh')
        const stopPropagation = vi.fn()

        await result.fireEvent(mesh, 'click', { stopPropagation })

        assert.equal(stopPropagation.mock.calls.length, 1)
    })

    it('does not fail when onSelect is not provided', async () => {
        const result = await renderPendingPoint()
        const mesh = result.scene.findByType('Mesh')

        await assert.doesNotReject(result.fireEvent(mesh, 'click'))
    })
})