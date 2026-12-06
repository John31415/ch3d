import React from 'react'
import { describe, expect, it, vi } from 'vitest'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import { HullScene } from './HullScene.jsx'

vi.mock('./HullFace.jsx', () => ({
    HullFace: ({ face, vertexMap, visible, selected }) => (
        <group
            userData={{
                component: 'HullFace',
                id: face.id,
                vertexIds: [...vertexMap.keys()],
                visible,
                selected,
            }}
        />
    ),
}))

vi.mock('./HullVertex.jsx', () => ({
    HullVertex: ({ vertex, selected }) => (
        <group
            userData={{
                component: 'HullVertex',
                id: vertex.id,
                selected,
            }}
        />
    ),
}))

vi.mock('./PendingPoint.jsx', () => ({
    PendingPoint: ({ point, selected }) => (
        <group
            userData={{
                component: 'PendingPoint',
                id: point.id,
                selected,
            }}
        />
    ),
}))

vi.mock('./NonHullPoint.jsx', () => ({
    NonHullPoint: ({ point, selected }) => (
        <group
            userData={{
                component: 'NonHullPoint',
                id: point.id,
                selected,
            }}
        />
    ),
}))

vi.mock('./HullEdge.jsx', () => ({
    HullEdge: ({ edge, horizon, selected }) => (
        <group
            userData={{
                component: 'HullEdge',
                id: edge.id,
                horizon,
                selected,
            }}
        />
    ),
}))

vi.mock('./InsertedPoint.jsx', () => ({
    InsertedPoint: ({ point }) => (
        <group
            userData={{
                component: 'InsertedPoint',
                id: point?.id ?? null,
            }}
        />
    ),
}))

vi.mock('./CameraController.jsx', () => ({
    CameraController: ({ points, onReady }) => (
        <group
            userData={{
                component: 'CameraController',
                pointIds: points.map((point) => point.id),
                hasOnReady: typeof onReady === 'function',
            }}
        />
    ),
}))

const colors = {
    sceneBackground: '#ffffff',
    hull: '#000000',
    visible: '#ff0000',
    selected: '#ffff00',
    horizon: '#ffaa00',
    inactive: '#888888',
    pending: '#00ff00',
    interior: '#aaaaaa',
    inserted: '#0000ff',
}

const createSnapshot = () => ({
    historicalVertices: [
        { id: 'h1', position: { x: -1, y: 0, z: 0 } },
    ],
    vertices: [
        { id: 'v1', position: { x: 1, y: 0, z: 0 } },
        { id: 'v2', position: { x: 0, y: 1, z: 0 } },
        { id: 'v3', position: { x: 0, y: 0, z: 1 } },
    ],
    faces: [
        { id: 'f1', vertexIds: ['v1', 'v2', 'v3'] },
        { id: 'f2', vertexIds: ['h1', 'v2', 'v3'] },
    ],
    visibleFaceIds: ['f2'],
    visibleFaces: [
        { id: 'f3', vertexIds: ['v1', 'v2', 'h1'] },
    ],
    edges: [
        { id: 'e1', vertexIds: ['v1', 'v2'] },
        { id: 'e2', vertexIds: ['v2', 'v3'] },
        { id: 'e3', vertexIds: ['v3', 'v1'] },
    ],
    horizon: [
        { from: 'v1', to: 'v2' },
        { from: 'v3', to: 'v2' },
    ],
    nonHullPoints: [
        { id: 'p1', position: { x: 2, y: 2, z: 2 } },
    ],
    remainingPoints: [
        { id: 'p2', position: { x: 3, y: 3, z: 3 } },
        { id: 'p3', position: { x: 4, y: 4, z: 4 } },
    ],
    insertedPoint: {
        id: 'p4',
        position: { x: 5, y: 5, z: 5 },
    },
})

function getComponents(renderer, component) {
    return renderer.scene.findAll(
        (node) =>
            node.type === 'Group' &&
            node.instance.userData.component === component,
    )
}

describe('HullScene', () => {
    it('renders the scene lights and all visualization components', async () => {
        const snapshot = createSnapshot()

        const renderer = await ReactThreeTestRenderer.create(
            <HullScene
                snapshot={snapshot}
                colors={colors}
            />,
        )

        const groups = renderer.scene.findAll(
            (node) => node.type === 'Group',
        )

        const components = groups.map(
            (group) => group.instance.userData.component,
        )

        expect(components).toContain('HullFace')
        expect(components).toContain('HullVertex')
        expect(components).toContain('HullEdge')
        expect(components).toContain('NonHullPoint')
        expect(components).toContain('PendingPoint')
        expect(components).toContain('InsertedPoint')
        expect(components).toContain('CameraController')

        expect(renderer.scene.findAll(
            (node) => node.type === 'AmbientLight',
        )).toHaveLength(1)

        expect(renderer.scene.findAll(
            (node) => node.type === 'DirectionalLight',
        )).toHaveLength(1)

        await renderer.unmount()
    })

    it('includes historical and current vertices in the vertex map', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene snapshot={createSnapshot()} colors={colors} />,
        )

        const faces = getComponents(renderer, 'HullFace')
        const currentFace = faces.find(
            (node) => node.instance.userData.id === 'f1',
        )

        expect(currentFace.instance.userData.vertexIds).toEqual([
            'h1',
            'v1',
            'v2',
            'v3',
        ])

        await renderer.unmount()
    })

    it('marks visible faces and renders removed visible faces', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene snapshot={createSnapshot()} colors={colors} />,
        )

        const faces = getComponents(renderer, 'HullFace')
        const faceStates = Object.fromEntries(
            faces.map((node) => [
                node.instance.userData.id,
                node.instance.userData.visible,
            ]),
        )

        expect(faceStates).toEqual({
            f1: false,
            f2: true,
            f3: true,
        })

        await renderer.unmount()
    })

    it('identifies horizon edges regardless of vertex order', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene snapshot={createSnapshot()} colors={colors} />,
        )

        const edges = getComponents(renderer, 'HullEdge')
        const horizonStates = Object.fromEntries(
            edges.map((node) => [
                node.instance.userData.id,
                node.instance.userData.horizon,
            ]),
        )

        expect(horizonStates).toEqual({
            e1: true,
            e2: true,
            e3: false,
        })

        await renderer.unmount()
    })

    it('selects the requested face', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene
                snapshot={createSnapshot()}
                colors={colors}
                selectedElement={{ type: 'face', id: 'f2' }}
            />,
        )

        const faces = getComponents(renderer, 'HullFace')
        const selectedFace = faces.find(
            (node) => node.instance.userData.id === 'f2',
        )

        expect(selectedFace.instance.userData.selected).toBe(true)

        await renderer.unmount()
    })

    it('selects the requested edge', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene
                snapshot={createSnapshot()}
                colors={colors}
                selectedElement={{ type: 'edge', id: 'e1' }}
            />,
        )

        const edges = getComponents(renderer, 'HullEdge')
        const selectedEdge = edges.find(
            (node) => node.instance.userData.id === 'e1',
        )

        expect(selectedEdge.instance.userData.selected).toBe(true)

        await renderer.unmount()
    })

    it('selects the requested vertex', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene
                snapshot={createSnapshot()}
                colors={colors}
                selectedElement={{ type: 'vertex', id: 'v1' }}
            />,
        )

        const vertices = getComponents(renderer, 'HullVertex')
        const selectedVertex = vertices.find(
            (node) => node.instance.userData.id === 'v1',
        )

        expect(selectedVertex.instance.userData.selected).toBe(true)

        await renderer.unmount()
    })

    it('selects the requested non-hull point', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene
                snapshot={createSnapshot()}
                colors={colors}
                selectedElement={{ type: 'point', id: 'p1' }}
            />,
        )

        const points = getComponents(renderer, 'NonHullPoint')
        expect(points[0].instance.userData.selected).toBe(true)

        await renderer.unmount()
    })

    it('selects the requested pending point', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene
                snapshot={createSnapshot()}
                colors={colors}
                selectedElement={{ type: 'point', id: 'p2' }}
            />,
        )

        const points = getComponents(renderer, 'PendingPoint')
        const selectedPoint = points.find(
            (node) => node.instance.userData.id === 'p2',
        )

        expect(selectedPoint.instance.userData.selected).toBe(true)

        await renderer.unmount()
    })

    it('passes current vertices and remaining points to the camera controller', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <HullScene
                snapshot={createSnapshot()}
                colors={colors}
                onCameraReady={() => { }}
            />,
        )

        const [cameraController] = getComponents(
            renderer,
            'CameraController',
        )

        expect(cameraController.instance.userData.pointIds).toEqual([
            'v1',
            'v2',
            'v3',
            'p2',
            'p3',
        ])

        expect(cameraController.instance.userData.hasOnReady).toBe(true)

        await renderer.unmount()
    })

    it('handles snapshots without optional collections', async () => {
        const snapshot = {
            vertices: [],
            faces: [],
            visibleFaceIds: [],
            edges: [],
            horizon: [],
        }

        const renderer = await ReactThreeTestRenderer.create(
            <HullScene snapshot={snapshot} colors={colors} />,
        )

        expect(getComponents(renderer, 'HullFace')).toHaveLength(0)
        expect(getComponents(renderer, 'HullEdge')).toHaveLength(0)
        expect(getComponents(renderer, 'HullVertex')).toHaveLength(0)
        expect(getComponents(renderer, 'NonHullPoint')).toHaveLength(0)
        expect(getComponents(renderer, 'PendingPoint')).toHaveLength(0)

        const [cameraController] = getComponents(
            renderer,
            'CameraController',
        )

        expect(cameraController.instance.userData.pointIds).toEqual([])

        await renderer.unmount()
    })
})