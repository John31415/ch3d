import assert from 'node:assert/strict'
import { afterEach, describe, it } from 'vitest'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import { InsertedPoint } from './InsertedPoint.jsx'

const point = {
    id: 'p1',
    position: { x: 1, y: 2, z: 3 },
}

const colors = {
    inserted: '#D7A83E',
}

let renderer

afterEach(async () => {
    if (renderer) {
        await renderer.unmount()
        renderer = null
    }
})

async function renderInsertedPoint(props = {}) {
    renderer = await ReactThreeTestRenderer.create(
        <InsertedPoint point={point} colors={colors} {...props} />,
    )

    return renderer
}

describe('InsertedPoint', () => {
    it('renders nothing when point is null', async () => {
        const result = await renderInsertedPoint({ point: null })

        assert.equal(result.scene.children.length, 0)
    })

    it('renders a mesh at the point coordinates', async () => {
        const result = await renderInsertedPoint()
        const mesh = result.scene.findByType('Mesh')

        assert.deepEqual(mesh.instance.position.toArray(), [1, 2, 3])
    })

    it('uses a sphere geometry with the expected radius and segments', async () => {
        const result = await renderInsertedPoint()
        const geometry = result.scene.findByType('SphereGeometry').instance

        assert.equal(geometry.parameters.radius, 0.045)
        assert.equal(geometry.parameters.widthSegments, 16)
        assert.equal(geometry.parameters.heightSegments, 16)
    })

    it('uses the inserted color for the material and emissive color', async () => {
        const result = await renderInsertedPoint()
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.color.getHexString(), 'd7a83e')
        assert.equal(material.emissive.getHexString(), 'd7a83e')
    })

    it('uses the expected emissive intensity', async () => {
        const result = await renderInsertedPoint()
        const material = result.scene.findByType('MeshStandardMaterial').instance

        assert.equal(material.emissiveIntensity, 0.35)
    })
})