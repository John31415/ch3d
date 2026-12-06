
import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import * as THREE from 'three'
import { NonHullPoint } from './NonHullPoint.jsx'

const point = {
    id: 'p1',
    position: { x: 1.5, y: -2, z: 3.25 },
}

const colors = {
    interior: '#A6A17D',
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

async function renderNonHullPoint(props = {}) {
    renderer = await ReactThreeTestRenderer.create(
        <NonHullPoint
            point={point}
            colors={colors}
            selected={false}
            {...props}
        />,
    )

    return renderer
}

describe('NonHullPoint', () => {
    it('renders a mesh at the point coordinates', async () => {
        const result = await renderNonHullPoint()
        const mesh = result.scene.findByType('Mesh')

        assert.ok(mesh.instance.isMesh)
        assert.deepEqual(mesh.instance.position.toArray(), [1.5, -2, 3.25])
    })

    it('uses the default sphere radius when not selected', async () => {
        const result = await renderNonHullPoint()
        const geometry = result.scene.findByType('SphereGeometry').instance

        assert.ok(geometry instanceof THREE.SphereGeometry)
        assert.equal(geometry.parameters.radius, 0.025)
        assert.equal(geometry.parameters.widthSegments, 16)
        assert.equal(geometry.parameters.heightSegments, 16)
    })

    it('increases the sphere radius when selected', async () => {
        const result = await renderNonHullPoint({ selected: true })
        const geometry = result.scene.findByType('SphereGeometry').instance

        assert.equal(geometry.parameters.radius, 0.05)
    })

    it('uses interior color and low emissive intensity when not selected', async () => {
        const result = await renderNonHullPoint()
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), 'a6a17d')
        assert.equal(material.emissive.getHexString(), 'a6a17d')
        assert.equal(material.emissiveIntensity, 0.03)
    })

    it('uses selected color and emissive intensity when selected', async () => {
        const result = await renderNonHullPoint({ selected: true })
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), 'eeb960')
        assert.equal(material.emissive.getHexString(), 'eeb960')
        assert.equal(material.emissiveIntensity, 0.4)
    })

    it('renders with transparency and reduced opacity when not selected', async () => {
        const result = await renderNonHullPoint()
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.transparent, true)
        assert.equal(material.opacity, 0.65)
    })

    it('renders opaque when selected', async () => {
        const result = await renderNonHullPoint({ selected: true })
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.transparent, false)
        assert.equal(material.opacity, 1)
    })

    it('calls onSelect with the selected point identifier', async () => {
        const onSelect = vi.fn()
        const result = await renderNonHullPoint({ onSelect })
        const mesh = result.scene.findByType('Mesh')

        await result.fireEvent(mesh, 'click')

        assert.equal(onSelect.mock.calls.length, 1)
        assert.deepEqual(onSelect.mock.calls[0][0], {
            type: 'point',
            id: 'p1',
        })
    })

    it('stops click event propagation', async () => {
        const result = await renderNonHullPoint()
        const mesh = result.scene.findByType('Mesh')
        const stopPropagation = vi.fn()

        await result.fireEvent(mesh, 'click', { stopPropagation })

        assert.equal(stopPropagation.mock.calls.length, 1)
    })

    it('does not fail when onSelect is not provided', async () => {
        const result = await renderNonHullPoint()
        const mesh = result.scene.findByType('Mesh')

        await assert.doesNotReject(result.fireEvent(mesh, 'click'))
    })
})
