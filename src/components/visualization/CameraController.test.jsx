import * as THREE from 'three'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup } from '@testing-library/react'
import ReactThreeTestRenderer from '@react-three/test-renderer'
import { CameraController } from './CameraController.jsx'

const mocks = vi.hoisted(() => ({
    calculateCameraFrame: vi.fn(),
    useFrame: vi.fn(),
    frameCallback: null,
    camera: null,
    controls: null,
    attachControls: true,
}))

vi.mock('@react-three/drei', async () => {
    const React = await import('react')
    const THREE = await import('three')

    return {
        OrbitControls: React.forwardRef(function MockOrbitControls(_, ref) {
            React.useImperativeHandle(ref, () => {
                if (!mocks.attachControls) {
                    mocks.controls = null
                    return null
                }

                mocks.controls = {
                    target: new THREE.Vector3(),
                    update: vi.fn(),
                    addEventListener: vi.fn(),
                    removeEventListener: vi.fn(),
                }

                return mocks.controls
            }, [])

            return null
        }),
    }
})

vi.mock('@react-three/fiber', async () => {
    const THREE = await import('three')

    mocks.camera = new THREE.PerspectiveCamera(
        75,
        1,
        0.1,
        1000,
    )

    return {
        useThree: () => ({
            camera: mocks.camera,
        }),
        useFrame: (callback) => {
            mocks.frameCallback = callback
        },
    }
})

vi.mock('./cameraFraming.js', () => ({
    calculateCameraFrame: mocks.calculateCameraFrame,
}))

describe('CameraController', () => {
    beforeEach(() => {
        mocks.attachControls = true
        mocks.calculateCameraFrame.mockReset()
        mocks.calculateCameraFrame.mockReturnValue({
            center: new THREE.Vector3(0, 0, 0),
            distance: 5,
        })

        mocks.useFrame.mockReset()
        mocks.frameCallback = null
        mocks.controls = null

        mocks.camera.position.set(0, 0, 0)
        mocks.camera.up.set(0, 1, 0)
    })

    afterEach(() => {
        cleanup()
    })

    it('calculates the initial camera frame using points and camera fov', async () => {
        const points = [
            { id: 'p1', position: { x: 1, y: 2, z: 3 } },
        ]

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={points} />,
        )

        expect(mocks.calculateCameraFrame).toHaveBeenCalledWith(
            points,
            75,
        )

        await renderer.unmount()
    })

    it('publishes camera actions through onReady', async () => {
        const onReady = vi.fn()

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} onReady={onReady} />,
        )

        expect(onReady).toHaveBeenCalledWith({
            reset: expect.any(Function),
            front: expect.any(Function),
            top: expect.any(Function),
            side: expect.any(Function),
        })

        await renderer.unmount()

        expect(onReady).toHaveBeenLastCalledWith(null)
    })

    it('works without an onReady callback', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} />,
        )

        expect(renderer.scene).toBeTruthy()

        await renderer.unmount()
    })

    it('exposes callable camera actions', async () => {
        let cameraActions

        const onReady = vi.fn((actions) => {
            if (actions) cameraActions = actions
        })

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} onReady={onReady} />,
        )

        expect(() => cameraActions.reset()).not.toThrow()
        expect(() => cameraActions.front()).not.toThrow()
        expect(() => cameraActions.top()).not.toThrow()
        expect(() => cameraActions.side()).not.toThrow()

        await renderer.unmount()
    })

    it('calculates the initial frame only once when points change', async () => {
        const initialPoints = [
            { id: 'p1', position: { x: 1, y: 2, z: 3 } },
        ]

        const updatedPoints = [
            { id: 'p2', position: { x: 4, y: 5, z: 6 } },
        ]

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={initialPoints} />,
        )

        await renderer.update(
            <CameraController points={updatedPoints} />,
        )

        expect(mocks.calculateCameraFrame).toHaveBeenCalledTimes(1)
        expect(mocks.calculateCameraFrame).toHaveBeenCalledWith(
            initialPoints,
            75,
        )

        await renderer.unmount()
    })

    it('clears the previous onReady callback when it changes', async () => {
        const firstOnReady = vi.fn()
        const secondOnReady = vi.fn()

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} onReady={firstOnReady} />,
        )

        expect(firstOnReady).toHaveBeenCalledWith({
            reset: expect.any(Function),
            front: expect.any(Function),
            top: expect.any(Function),
            side: expect.any(Function),
        })

        await renderer.update(
            <CameraController points={[]} onReady={secondOnReady} />,
        )

        expect(firstOnReady).toHaveBeenLastCalledWith(null)

        expect(secondOnReady).toHaveBeenCalledWith({
            reset: expect.any(Function),
            front: expect.any(Function),
            top: expect.any(Function),
            side: expect.any(Function),
        })

        await renderer.unmount()
    })

    it('interpolates the camera position during a transition', async () => {
        let cameraActions

        const onReady = vi.fn((actions) => {
            if (actions) cameraActions = actions
        })

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} onReady={onReady} />,
        )

        cameraActions.front()

        expect(mocks.frameCallback).toEqual(expect.any(Function))

        mocks.frameCallback(null, 0.15)

        expect(mocks.camera.position.z).toBeCloseTo(2.5)
        expect(mocks.camera.position.x).toBeCloseTo(0)
        expect(mocks.camera.position.y).toBeCloseTo(0)

        await renderer.unmount()
    })

    it('completes the camera transition and clears it', async () => {
        let cameraActions

        const onReady = vi.fn((actions) => {
            if (actions) cameraActions = actions
        })

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} onReady={onReady} />,
        )

        cameraActions.front()

        mocks.frameCallback(null, 0.3)

        expect(mocks.camera.position.x).toBeCloseTo(0)
        expect(mocks.camera.position.y).toBeCloseTo(0)
        expect(mocks.camera.position.z).toBeCloseTo(5)

        expect(mocks.controls.target.toArray()).toEqual([0, 0, 0])
        expect(mocks.camera.up.toArray()).toEqual([0, 1, 0])

        const completedPosition = mocks.camera.position.clone()

        // Una transición finalizada no debe volver a modificar la cámara.
        mocks.frameCallback(null, 0.1)

        expect(mocks.camera.position.toArray()).toEqual(
            completedPosition.toArray(),
        )

        await renderer.unmount()
    })

    it('cancels the transition when the user starts interacting with controls', async () => {
        let cameraActions

        const onReady = vi.fn((actions) => {
            if (actions) cameraActions = actions
        })

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} onReady={onReady} />,
        )

        cameraActions.front()

        mocks.frameCallback(null, 0.15)

        const positionBeforeInteraction =
            mocks.camera.position.clone()

        const startHandler = mocks.controls.addEventListener.mock.calls
            .find(([event]) => event === 'start')[1]

        startHandler()

        mocks.frameCallback(null, 0.1)

        expect(mocks.camera.position.toArray()).toEqual(
            positionBeforeInteraction.toArray(),
        )

        await renderer.unmount()
    })

    it('removes the controls start listener on unmount', async () => {
        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} />,
        )

        const addListenerCall = mocks.controls.addEventListener.mock.calls
            .find(([event]) => event === 'start')

        expect(addListenerCall).toBeDefined()

        const [eventName, handler] = addListenerCall

        expect(eventName).toBe('start')
        expect(handler).toEqual(expect.any(Function))

        await renderer.unmount()

        expect(mocks.controls.removeEventListener).toHaveBeenCalledWith(
            'start',
            handler,
        )
    })

    it('handles unavailable controls references', async () => {
        mocks.attachControls = false

        let cameraActions

        const onReady = vi.fn((actions) => {
            if (actions) cameraActions = actions
        })

        const renderer = await ReactThreeTestRenderer.create(
            <CameraController points={[]} onReady={onReady} />,
        )

        expect(mocks.controls).toBeNull()

        // setView debe salir sin iniciar una transición.
        expect(() => cameraActions.front()).not.toThrow()

        // El callback de frame tampoco debe modificar la cámara.
        const initialPosition = mocks.camera.position.clone()

        mocks.frameCallback(null, 0.3)

        expect(mocks.camera.position.toArray()).toEqual(
            initialPosition.toArray(),
        )

        await renderer.unmount()
    })
})
