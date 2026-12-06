
import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import * as THREE from 'three'
import { HullFace } from './HullFace.jsx'

const face = {
    id: 'f1',
    vertexIds: ['v1', 'v2', 'v3'],
}

const vertexMap = new Map([
    ['v1', { id: 'v1', position: { x: 0, y: 0, z: 0 } }],
    ['v2', { id: 'v2', position: { x: 1, y: 0, z: 0 } }],
    ['v3', { id: 'v3', position: { x: 0, y: 1, z: 0 } }],
])

const colors = {
    hull: '#59807F',
    visible: '#D47C66',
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

async function renderHullFace(props = {}) {
    renderer = await ReactThreeTestRenderer.create(
        <HullFace
            face={face}
            vertexMap={vertexMap}
            visible={false}
            colors={colors}
            selected={false}
            {...props}
        />,
    )

    return renderer
}

describe('HullFace', () => {
    it('renders a mesh for valid geometry', async () => {
        const result = await renderHullFace()

        const mesh = result.scene.findByType('Mesh')

        assert.ok(mesh.instance.isMesh)
        assert.ok(mesh.instance.geometry instanceof THREE.BufferGeometry)
    })

    it('does not render when geometry is invalid', async () => {
        const result = await renderHullFace({
            vertexMap: new Map(),
        })

        assert.equal(result.scene.findAllByType('Mesh').length, 0)
    })

    it('uses hull color and default opacity for a non-visible face', async () => {
        const result = await renderHullFace()

        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), '59807f')
        assert.equal(material.opacity, 0.22)
    })

    it('uses visible color and opacity for a visible face', async () => {
        const result = await renderHullFace({
            visible: true,
        })

        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), 'd47c66')
        assert.equal(material.opacity, 0.45)
    })

    it('uses selected color and opacity for a selected face', async () => {
        const result = await renderHullFace({
            selected: true,
            visible: true,
        })

        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), 'eeb960')
        assert.equal(material.opacity, 0.65)
    })

    it('configures the material for transparent double-sided rendering', async () => {
        const result = await renderHullFace()

        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.side, THREE.DoubleSide)
        assert.equal(material.transparent, true)
        assert.equal(material.roughness, 0.7)
        assert.equal(material.polygonOffset, true)
        assert.equal(material.polygonOffsetFactor, 1)
        assert.equal(material.polygonOffsetUnits, 1)
    })

    it('calls onSelect with the selected face identifier', async () => {
        const onSelect = vi.fn()
        const result = await renderHullFace({ onSelect })
        const mesh = result.scene.findByType('Mesh')

        await result.fireEvent(mesh, 'click')

        assert.equal(onSelect.mock.calls.length, 1)
        assert.deepEqual(onSelect.mock.calls[0][0], {
            type: 'face',
            id: 'f1',
        })
    })

    it('stops click event propagation', async () => {
        const result = await renderHullFace()
        const mesh = result.scene.findByType('Mesh')
        const stopPropagation = vi.fn()

        await result.fireEvent(mesh, 'click', {
            stopPropagation,
        })

        assert.equal(stopPropagation.mock.calls.length, 1)
    })

    it('does not fail when onSelect is not provided', async () => {
        const result = await renderHullFace()
        const mesh = result.scene.findByType('Mesh')

        await assert.doesNotReject(
            result.fireEvent(mesh, 'click'),
        )
    })
})
